import { config } from './config';

const BASE = 'https://api.comfydeploy.com';

// Pone una imagen en cola y devuelve el id del "run" (la tarea de generacion).
export async function encolarImagen(prompt: string): Promise<string> {
  const res = await fetch(`${BASE}/api/run/deployment/queue`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.comfyApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      deployment_id: config.comfyDeploymentId,
      inputs: { [config.comfyInputName]: prompt },
    }),
  });
  if (!res.ok) {
    const detalle = await res.text().catch(() => '');
    throw new Error(`ComfyDeploy rechazo la solicitud (codigo ${res.status}). ${detalle}`.trim());
  }
  const data = (await res.json()) as { run_id?: string };
  if (!data.run_id) throw new Error('ComfyDeploy no devolvio un run_id.');
  return data.run_id;
}

interface RunRespuesta {
  status?: string;
  outputs?: unknown[];
}

async function consultarRun(runId: string): Promise<RunRespuesta> {
  const res = await fetch(`${BASE}/api/run/${runId}`, {
    headers: { Authorization: `Bearer ${config.comfyApiKey}` },
  });
  if (!res.ok) throw new Error(`No pude consultar el estado del run (codigo ${res.status}).`);
  return (await res.json()) as RunRespuesta;
}

// Busca la URL de la primera imagen dentro del arreglo "outputs".
// Soporta las formas mas comunes que devuelve ComfyDeploy.
function sacarUrlImagen(outputs: unknown[] | undefined): string | null {
  if (!Array.isArray(outputs)) return null;
  for (const salida of outputs) {
    const o = salida as Record<string, any>;
    const data = (o?.data ?? o) as Record<string, any>;
    const imagenes = data?.images ?? data?.gifs ?? data?.files;
    if (Array.isArray(imagenes) && imagenes[0]?.url) return String(imagenes[0].url);
    if (typeof data?.url === 'string') return data.url;
  }
  return null;
}

function esExito(status: string): boolean {
  return ['success', 'complete', 'completed', 'succeeded'].includes(status);
}

function esFallo(status: string): boolean {
  return ['failed', 'error', 'cancelled', 'canceled', 'timeout'].includes(status);
}

// Revisa el run cada 3 segundos hasta que termine, falle, o se acabe el
// tiempo de espera (120 segundos). Devuelve la URL de la imagen lista.
export async function esperarImagen(runId: string): Promise<string> {
  const INICIO = Date.now();
  const TIMEOUT_MS = 120_000;
  const ESPERA_MS = 3_000;
  while (Date.now() - INICIO < TIMEOUT_MS) {
    const run = await consultarRun(runId);
    const status = String(run.status ?? '').toLowerCase();
    if (esExito(status)) {
      const url = sacarUrlImagen(run.outputs);
      if (url) return url;
      throw new Error('La imagen se genero pero no encontre su URL en la respuesta.');
    }
    if (esFallo(status)) {
      throw new Error(`La generacion fallo (estado: ${run.status}).`);
    }
    await new Promise((resolver) => setTimeout(resolver, ESPERA_MS));
  }
  throw new Error('Se acabo el tiempo de espera (120 segundos). Intenta de nuevo.');
}
