import { CreateMLCEngine, type MLCEngine, type InitProgressCallback } from "@mlc-ai/web-llm";
import { z } from "zod";
import type { PromptDiagramEdge, PromptDiagramNode } from "./prompts";
import { architectureSchema, sanitizeArchitecture, type ArchitectureResult } from "./schemas.ts";

// Defines the model to use. Phi-3 is a good balance of speed and quality for this use case.
const SELECTED_MODEL = "Phi-3-mini-4k-instruct-q4f16_1-MLC";
const architectureNodesSchema = architectureSchema.pick({ nodes: true });
const architectureEdgesSchema = architectureSchema.pick({ edges: true, recommendations: true });

const ARCHITECTURE_ERRORS = {
    context: "O pedido e o diagrama atual ultrapassam o limite do modelo WebLLM. Reduza o texto ou selecione outro provider, como Ollama.",
    length: "O WebLLM atingiu o limite antes de concluir o diagrama. Divida o pedido em etapas ou selecione outro provider, como Ollama.",
    invalid: "O WebLLM retornou um diagrama em formato inválido. Reformule o pedido ou tente outro provider.",
};

export class WebLLMArchitectureError extends Error {
    readonly code: keyof typeof ARCHITECTURE_ERRORS;

    constructor(code: keyof typeof ARCHITECTURE_ERRORS) {
        super(ARCHITECTURE_ERRORS[code]);
        this.name = "WebLLMArchitectureError";
        this.code = code;
    }
}

export class WebLLMService {
    private static instance: WebLLMService;
    private engine: MLCEngine | null = null;
    private isLoading = false;

    private constructor() { }

    public static getInstance(): WebLLMService {
        if (!WebLLMService.instance) {
            WebLLMService.instance = new WebLLMService();
        }
        return WebLLMService.instance;
    }

    public async initialize(onProgress: InitProgressCallback): Promise<void> {
        if (this.engine) return;

        this.isLoading = true;
        try {
            this.engine = await CreateMLCEngine(
                SELECTED_MODEL,
                { initProgressCallback: onProgress }
            );
        } finally {
            this.isLoading = false;
        }
    }

    public async generate(
        prompt: string,
        currentNodes: readonly PromptDiagramNode[] = [],
        currentEdges: readonly PromptDiagramEdge[] = [],
    ): Promise<ArchitectureResult> {
        const existing = currentNodes.length > 0 ? JSON.stringify({
            nodes: currentNodes.map(({ id, type, data }) => ({
                id, type, data: { label: data?.label, service: data?.service, metadata: data?.metadata },
            })),
            edges: currentEdges.map(({ id, source, target, label }) => ({
                id, source, target, label: typeof label === "string" ? label : undefined,
            })),
        }) : "";
        const instructions = [
            "Generate an AWS architecture graph as compact JSON. Include every requested component and connection once.",
            "Use short unique IDs, exact AWS service names, and short labels. Include account names in labels when they distinguish components.",
            "Omit optional fields unless useful. Every metadata value must be a string.",
            existing && `Return the full updated graph. Keep existing IDs and components unless the user asks to remove them. Existing graph: ${existing}`,
        ].filter(Boolean).join("\n");

        try {
            return sanitizeArchitecture(await this.generateArchitectureJson(prompt, instructions, architectureSchema));
        } catch (error) {
            if (!(error instanceof WebLLMArchitectureError) || error.code === "context") throw error;
            // Each pass gets its own context window while the edge pass reuses the node IDs.
            const { nodes } = await this.generateArchitectureJson(
                prompt, `${instructions}\nReturn only the nodes.`, architectureNodesSchema,
            );
            if (nodes.length === 0) return { nodes, edges: [] };

            const endpointId = z.enum(nodes.map(({ id }) => id));
            const edgeSchema = architectureSchema.shape.edges.element.extend({ source: endpointId, target: endpointId });
            const endpoints = JSON.stringify(nodes.map(({ id, data: { label, service } }) => ({ id, label, service })));
            const connections = await this.generateArchitectureJson(
                prompt,
                `${instructions}\nReturn only the directed edges. Use the exact IDs from these nodes as source and target: ${endpoints}`,
                architectureEdgesSchema.extend({ edges: z.array(edgeSchema) }),
            );
            return { nodes, ...connections };
        }
    }

    private async generateArchitectureJson<T>(prompt: string, instructions: string, schema: z.ZodType<T>): Promise<T> {
        if (!this.engine) throw new Error("WebLLM Engine not initialized");

        const response = await this.engine.chat.completions.create({
            messages: [
                { role: "system", content: instructions },
                { role: "user", content: prompt },
            ],
            response_format: { type: "json_object", schema: JSON.stringify(z.toJSONSchema(schema)) },
            temperature: 0.1,
        }).catch((error: unknown) => {
            if (error instanceof Error && error.name === "ContextWindowSizeExceededError") {
                throw new WebLLMArchitectureError("context");
            }
            throw error;
        });

        const choice = response.choices[0];
        const errorCode = choice?.finish_reason === "length" ? "length" : "invalid";
        let json: unknown;
        try {
            json = JSON.parse(choice?.message.content ?? "");
        } catch {
            throw new WebLLMArchitectureError(errorCode);
        }
        const result = schema.safeParse(json);
        if (!result.success) throw new WebLLMArchitectureError(errorCode);
        return result.data;
    }

    public async generateSpecification(nodes: any[], edges: any[], diagramName?: string): Promise<string> {
        if (!this.engine) {
            throw new Error("WebLLM Engine not initialized");
        }

        // Serialize diagram
        const diagramDescription = this.serializeDiagram(nodes, edges, diagramName);

        const systemPrompt = `
You are an AWS Solutions Architect and Technical Writer.

Analyze the architecture diagram and generate a technical specification in Markdown format.

Include these sections:

1. **Executive Summary**: Brief overview (2-3 sentences)

2. **Architecture Overview**: High-level design description

3. **Components**: Detailed component descriptions with purpose and configuration

4. **Data Flow**: How requests flow through the system step-by-step

5. **Security**: Security considerations and best practices

6. **Scalability**: Performance and scale recommendations

**FORMATTING RULES:**
- Use proper heading hierarchy (##, ###)
- Add blank lines between all sections
- Add blank lines before and after lists
- Use bullet points with proper spacing
- Ensure readability with adequate whitespace

**OUTPUT FORMAT:**
- Start with # title
- Add TWO blank lines after major sections (##)
- Add ONE blank line after subsections (###)
- Add blank lines before and after all lists

Output ONLY the markdown content, no preamble.
        `.trim();

        const response = await this.engine.chat.completions.create({
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: diagramDescription }
            ],
            temperature: 0.3,
        });

        return response.choices[0].message.content || "# Error\n\nFailed to generate specification.";
    }

    private serializeDiagram(nodes: any[], edges: any[], diagramName?: string): string {
        let output = '';

        if (diagramName) {
            output += `Architecture: ${diagramName}\n\n`;
        }

        output += '## Components:\n\n';
        nodes.forEach((node, i) => {
            output += `${i + 1}. ${node.data?.label || 'Component'} (${node.data?.service || 'Service'})\n`;
        });

        output += '\n## Connections:\n\n';
        edges.forEach((edge, i) => {
            const src = nodes.find(n => n.id === edge.source)?.data?.label || edge.source;
            const tgt = nodes.find(n => n.id === edge.target)?.data?.label || edge.target;
            output += `${i + 1}. ${src} → ${tgt}${edge.label ? ` (${edge.label})` : ''}\n`;
        });

        return output;
    }

    public isReady(): boolean {
        return !!this.engine;
    }
}

