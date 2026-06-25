import * as path from 'path';
import * as dotenv from 'dotenv';

// Carga el archivo .env que esta en la raiz del proyecto, sin importar
// desde que carpeta se ejecute el bot. "quiet" evita mensajes de publicidad.
dotenv.config({ path: path.resolve(__dirname, '..', '.env'), quiet: true });

// Convierte texto como "true" / "false" en un valor verdadero/falso.
function comoBooleano(valor: string | undefined, porDefecto: boolean): boolean {
  if (valor === undefined || valor.trim() === '') return porDefecto;
  return ['1', 'true', 'si', 'sí', 'yes'].includes(valor.trim().toLowerCase());
}

export const config = {
  telegramToken: (process.env.TELEGRAM_TOKEN ?? '').trim(),
  comfyApiKey: (process.env.COMFYDEPLOY_API_KEY ?? '').trim(),
  comfyDeploymentId: (process.env.COMFYDEPLOY_DEPLOYMENT_ID ?? '').trim(),
  comfyInputName: (process.env.COMFYDEPLOY_INPUT_NAME ?? 'prompt').trim() || 'prompt',
  deepseekApiKey: (process.env.DEEPSEEK_API_KEY ?? '').trim(),
  demoMode: comoBooleano(process.env.DEMO_MODE, true),
};

// Devuelve la lista de variables que faltan. En modo demo solo hace falta el
// token de Telegram; en modo real tambien las claves de ComfyDeploy.
export function revisarConfig(): string[] {
  const faltan: string[] = [];
  if (!config.telegramToken) faltan.push('TELEGRAM_TOKEN');
  if (!config.demoMode) {
    if (!config.comfyApiKey) faltan.push('COMFYDEPLOY_API_KEY');
    if (!config.comfyDeploymentId) faltan.push('COMFYDEPLOY_DEPLOYMENT_ID');
    if (!config.comfyInputName) faltan.push('COMFYDEPLOY_INPUT_NAME');
  }
  return faltan;
}
