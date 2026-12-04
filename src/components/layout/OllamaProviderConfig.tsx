"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEFAULT_OLLAMA_URL, listOllamaModels, normalizeOllamaUrl } from "@/lib/ai/ollama";
import { useDiagramStore } from "@/lib/store";

export function OllamaProviderConfig({ onClose }: { onClose: () => void }) {
  const config = useDiagramStore((s) => s.ollamaConfig);
  const active = useDiagramStore((s) => s.aiProvider === "ollama");
  const connectOllama = useDiagramStore((s) => s.connectOllama);
  const disconnectOllama = useDiagramStore((s) => s.disconnectOllama);
  const id = useId();
  const [baseUrl, setBaseUrl] = useState(config?.baseUrl ?? DEFAULT_OLLAMA_URL);
  const [models, setModels] = useState<string[]>([]);
  const [model, setModel] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const discovery = useRef<AbortController | null>(null);

  useEffect(() => () => discovery.current?.abort(), []);

  const discoverModels = async () => {
    if (discovery.current) return;
    const controller = new AbortController();
    discovery.current = controller;
    setLoading(true);
    setError("");
    setModels([]);
    try {
      const endpoint = normalizeOllamaUrl(baseUrl);
      const available = await listOllamaModels(endpoint, controller.signal);
      if (controller.signal.aborted) return;
      if (available.length === 0) {
        setError("Nenhum modelo de chat encontrado. Instale um modelo com ollama pull <modelo> e tente novamente.");
        return;
      }
      const preferred = model || (config?.baseUrl === endpoint ? config.model : "");
      setBaseUrl(endpoint);
      setModels(available);
      setModel(available.includes(preferred) ? preferred : available[0]);
    } catch (error) {
      if (controller.signal.aborted) return;
      setError(error instanceof Error ? error.message : "Não foi possível listar os modelos do Ollama.");
    } finally {
      discovery.current = null;
      if (!controller.signal.aborted) setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    if (models.length === 0) {
      void discoverModels();
      return;
    }
    connectOllama({ baseUrl, model });
    toast.success("Ollama conectado.");
    onClose();
  };

  return (
    <form className="grid gap-3 rounded-xl border p-4" onSubmit={handleSubmit}>
      <p id={`${id}-help`} className="text-xs text-muted-foreground">
        O navegador se conecta à sua instância do Ollama. Se solicitado, permita o acesso à rede local.
      </p>
      <div className="grid gap-1.5">
        <label htmlFor={`${id}-url`} className="text-xs font-medium">URL do Ollama</label>
        <Input
          id={`${id}-url`}
          name="baseUrl"
          type="url"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          disabled={loading}
          value={baseUrl}
          aria-describedby={`${id}-help`}
          className="min-h-12 text-base"
          onChange={(event) => {
            setBaseUrl(event.target.value);
            setModels([]);
            setModel("");
            setError("");
          }}
        />
      </div>
      {models.length > 0 && (
        <div className="grid gap-1.5">
          <label htmlFor={`${id}-model`} className="text-xs font-medium">Modelo</label>
          <select
            id={`${id}-model`}
            name="model"
            className="min-h-12 w-full rounded-md border border-input bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            value={model}
            onChange={(event) => setModel(event.target.value)}
          >
            {models.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
      )}
      {active && config && (
        <p className="break-all text-xs text-muted-foreground">Modelo ativo · {config.model}</p>
      )}
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" className="min-h-12" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
          {loading ? "Buscando modelos…" : models.length > 0 ? "Usar Ollama" : "Buscar modelos"}
        </Button>
        {models.length > 0 && (
          <Button type="button" variant="outline" className="min-h-12" onClick={discoverModels}>
            Atualizar lista
          </Button>
        )}
        {active && (
          <Button type="button" variant="ghost" className="min-h-12" onClick={() => {
            disconnectOllama();
            onClose();
          }}>
            Desconectar
          </Button>
        )}
      </div>
    </form>
  );
}
