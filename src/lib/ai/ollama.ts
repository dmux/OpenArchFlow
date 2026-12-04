import { z } from "zod";

export const DEFAULT_OLLAMA_URL = "http://127.0.0.1:11434";

const modelListSchema = z.object({
  models: z.array(z.object({
    model: z.string().optional(),
    name: z.string().optional(),
    capabilities: z.array(z.string()).optional(),
  })),
});

const chatResponseSchema = z.object({ message: z.object({ content: z.string() }) });

export interface OllamaConfig {
  baseUrl: string;
  model: string;
}

interface OllamaMessage {
  role: "user" | "assistant";
  content: string;
}

interface OllamaTextRequest extends OllamaConfig {
  instructions: string;
  input: string;
  history?: readonly OllamaMessage[];
  format?: "json" | Record<string, unknown>;
}

export function normalizeOllamaUrl(value: string): string {
  let url: URL | undefined;
  try {
    url = new URL(value.trim());
  } catch {
    // Use the same message for malformed and unsupported URLs.
  }
  if (
    !url || (url.protocol !== "http:" && url.protocol !== "https:") ||
    url.username || url.password || url.search || url.hash
  ) {
    throw new Error("Informe a URL base HTTP ou HTTPS do Ollama, sem credenciais, parâmetros ou fragmento.");
  }
  return url.href.replace(/\/+$/, "");
}

function getTargetAddressSpace(hostname: string) {
  const host = hostname.replace(/\.$/, "");
  if (host === "localhost" || host.endsWith(".localhost") || host === "[::1]" || /^127(?:\.\d{1,3}){3}$/.test(host)) {
    return "loopback";
  }
  if (
    host.endsWith(".local") ||
    /^\[(?:f[cd][\da-f]{2}|fe[89ab][\da-f]):/i.test(host) ||
    /^(?:10|192\.168|172\.(?:1[6-9]|2\d|3[01])|169\.254)\.[\d.]+$/.test(host)
  ) {
    return "local";
  }
}

async function queryNetworkPermission(name: "local-network" | "loopback-network") {
  try {
    return (await navigator.permissions.query({ name: name as PermissionName })).state;
  } catch {
    // Browsers that don't recognize these permissions handle the request normally.
  }
}

async function fetchOllama(baseUrl: string, path: "/api/tags" | "/api/chat", init: RequestInit): Promise<unknown> {
  const url = new URL(`${normalizeOllamaUrl(baseUrl)}${path}`);
  const targetAddressSpace = getTargetAddressSpace(url.hostname);
  if (targetAddressSpace) {
    const permission = targetAddressSpace === "loopback" ? "loopback-network" : "local-network";
    if (await queryNetworkPermission(permission) === "denied") {
      throw new Error("Permita o acesso à rede local nas configurações deste site no navegador e tente novamente.");
    }
  }

  const options = {
    ...init,
    mode: "cors",
    cache: "no-store",
    credentials: "omit",
    redirect: "error",
    targetAddressSpace,
  } satisfies RequestInit & { targetAddressSpace?: "local" | "loopback" };

  let response: Response;
  try {
    response = await fetch(url, options);
  } catch {
    if (init.signal?.reason?.name === "TimeoutError") {
      throw new Error("O Ollama demorou para responder. Confira a instância e tente novamente.");
    }
    throw new Error("Não foi possível acessar o Ollama. Confira o endereço, a permissão de rede local do navegador e a origem em OLLAMA_ORIGINS.");
  }

  if (!response.ok) {
    if (path === "/api/chat" && response.status === 404) {
      throw new Error("Modelo indisponível no Ollama. Atualize a lista de modelos nas configurações de IA.");
    }
    throw new Error(`O Ollama respondeu com HTTP ${response.status}. Confira a instância e o modelo selecionado.`);
  }

  return response.json().catch(() => {
    throw new Error("O Ollama retornou uma resposta inválida.");
  });
}

export async function listOllamaModels(baseUrl: string, signal?: AbortSignal): Promise<string[]> {
  const timeout = AbortSignal.timeout(30_000);
  const response = await fetchOllama(baseUrl, "/api/tags", {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  const result = modelListSchema.safeParse(response);
  if (!result.success) {
    throw new Error("O Ollama retornou uma lista de modelos inválida.");
  }
  const models = result.data.models.flatMap(({ model, name, capabilities }) => {
    if (capabilities && !capabilities.includes("completion")) return [];
    const tag = model?.trim() || name?.trim();
    return tag ? [tag] : [];
  });
  return [...new Set<string>(models)];
}

export async function requestOllamaText(request: OllamaTextRequest): Promise<string> {
  const response = await fetchOllama(request.baseUrl, "/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(300_000),
    body: JSON.stringify({
      model: request.model,
      messages: [
        { role: "system", content: request.instructions },
        ...(request.history ?? []),
        { role: "user", content: request.input },
      ],
      stream: false,
      think: false,
      format: request.format,
    }),
  });
  const result = chatResponseSchema.safeParse(response);
  if (!result.success || !result.data.message.content.trim()) {
    throw new Error("O Ollama retornou uma resposta vazia.");
  }
  return result.data.message.content;
}

export async function requestOllamaJson<T>(
  request: OllamaTextRequest & { format: NonNullable<OllamaTextRequest["format"]> },
  validate: (value: unknown) => T,
): Promise<T> {
  const text = await requestOllamaText(request);
  try {
    return validate(JSON.parse(text));
  } catch {
    throw new Error("O Ollama retornou uma resposta fora do formato esperado. Tente novamente ou selecione outro modelo.");
  }
}
