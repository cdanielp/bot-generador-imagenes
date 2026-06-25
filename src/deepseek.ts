import { config } from './config';

// Si hay DEEPSEEK_API_KEY, usa DeepSeek para mejorar el prompt antes de
// generar la imagen. Si no hay clave, o si algo falla, devuelve el texto
// original tal cual (nunca rompe el flujo).
export async function mejorarPrompt(texto: string): Promise<string> {
  if (!config.deepseekApiKey) return texto;
  try {
    const res = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.deepseekApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content:
              'Mejora este prompt para generar imágenes, responde solo el prompt mejorado en inglés.',
          },
          { role: 'user', content: texto },
        ],
        stream: false,
      }),
    });
    if (!res.ok) return texto;
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const mejorado = data?.choices?.[0]?.message?.content;
    return typeof mejorado === 'string' && mejorado.trim() ? mejorado.trim() : texto;
  } catch {
    return texto;
  }
}
