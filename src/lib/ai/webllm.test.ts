import assert from "node:assert/strict";
import { test } from "node:test";
import { WebLLMService } from "./webllm.ts";

const nodes = [
  { id: "workflow", type: "aws-compute", data: { label: "Step Functions", service: "Step Functions" } },
  { id: "dev", type: "aws-compute", data: { label: "Glue Dev", service: "Glue" } },
  { id: "hol", type: "aws-compute", data: { label: "Glue Hol", service: "Glue" } },
];
const edges = [
  { id: "dev-job", source: "workflow", target: "dev" },
  { id: "hol-job", source: "workflow", target: "hol" },
];

test("recovers a graph by requesting nodes and then edges when the full response is truncated", async () => {
  const requests: { messages: { content: string }[]; response_format: { schema: string } }[] = [];
  const replies = [
    { finish_reason: "length", message: { content: '{"nodes":[' } },
    { finish_reason: "stop", message: { content: JSON.stringify({ nodes }) } },
    { finish_reason: "stop", message: { content: JSON.stringify({ edges }) } },
  ];
  const service = WebLLMService.getInstance();
  Reflect.set(service, "engine", {
    chat: { completions: { create: async (request: typeof requests[number]) => {
      requests.push(request);
      return { choices: [replies[requests.length - 1]] };
    } } },
  });

  const existing = [{ ...nodes[0], position: { x: 515, y: 105 } }];
  const result = await service.generate("Acione os jobs Dev e Hol no workflow existente.", existing);

  assert.deepEqual(result, { nodes, edges });
  assert.deepEqual(requests.map((request) => JSON.parse(request.response_format.schema).required), [
    ["nodes", "edges"], ["nodes"], ["edges"],
  ]);
  assert.doesNotMatch(requests[0].messages[0].content, /"position"/);
  assert.match(requests[2].messages[0].content, /"id":"hol"/);
  const endpointSchema = JSON.parse(requests[2].response_format.schema).properties.edges.items.properties;
  assert.deepEqual(endpointSchema.source.enum, ["workflow", "dev", "hol"]);
  assert.deepEqual(endpointSchema.target.enum, endpointSchema.source.enum);
});

test("accepts a valid graph even when the completion reached the token limit", async () => {
  let calls = 0;
  const service = WebLLMService.getInstance();
  Reflect.set(service, "engine", {
    chat: { completions: { create: async () => {
      calls++;
      return { choices: [{ finish_reason: "length", message: { content: JSON.stringify({ nodes, edges }) } }] };
    } } },
  });

  assert.deepEqual(await service.generate("Desenhe o workflow."), { nodes, edges });
  assert.equal(calls, 1);
});

test("reports an oversized input without retrying the same prompt", async () => {
  let calls = 0;
  const service = WebLLMService.getInstance();
  Reflect.set(service, "engine", {
    chat: { completions: { create: async () => {
      calls++;
      const error = new Error("Prompt exceeds the model's context window");
      error.name = "ContextWindowSizeExceededError";
      throw error;
    } } },
  });

  await assert.rejects(service.generate("Desenhe o workflow."), { name: "WebLLMArchitectureError", code: "context" });
  assert.equal(calls, 1);
});
