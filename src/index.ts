import { Telegraf } from 'telegraf';
import { config, revisarConfig } from './config';
import { encolarImagen, esperarImagen } from './comfydeploy';
import { mejorarPrompt } from './deepseek';

// Imagen de ejemplo que se devuelve en modo demo (no llama a ComfyDeploy).
const IMAGEN_DEMO = 'https://picsum.photos/seed/comfydeploy/768/768';

// Quita el "/comando" del inicio y deja solo lo que escribio el usuario.
function sacarTexto(textoCompleto: string): string {
  return textoCompleto.replace(/^\/[^\s@]+(?:@\w+)?\s*/, '').trim();
}

console.log(`Iniciando bot generador de imagenes en modo ${config.demoMode ? 'DEMO' : 'REAL'}...`);

// --- Revision de configuracion -------------------------------------------
const faltan = revisarConfig();
if (faltan.includes('TELEGRAM_TOKEN')) {
  console.error(
    '\n❌ Falta TELEGRAM_TOKEN en el archivo .env.\n' +
      '   1) Crea un bot con @BotFather en Telegram.\n' +
      '   2) Copia el token que te entrega.\n' +
      '   3) Pegalo en el archivo .env (copia .env.example a .env si no existe).\n',
  );
  process.exit(1);
}
if (!config.demoMode && faltan.length > 0) {
  console.error(
    '\n❌ Estas en modo REAL (DEMO_MODE=false) pero faltan estas variables en .env:\n' +
      faltan.map((v) => '     - ' + v).join('\n') +
      '\n   Llenalas, o pon DEMO_MODE=true para probar sin claves reales.\n',
  );
  process.exit(1);
}

const bot = new Telegraf(config.telegramToken);

const TEXTO_AYUDA =
  '🎨 *Bot generador de imagenes*\n\n' +
  'Pideme una imagen asi:\n' +
  '`/imagen una descripcion de lo que quieres`\n\n' +
  'Ejemplo:\n' +
  '`/imagen un gato astronauta flotando sobre la luna`' +
  (config.demoMode
    ? '\n\n🧪 Estoy en *modo demo*: te devuelvo una imagen de ejemplo, sin gastar API.'
    : '');

bot.start((ctx) => ctx.reply(TEXTO_AYUDA, { parse_mode: 'Markdown' }));
bot.help((ctx) => ctx.reply(TEXTO_AYUDA, { parse_mode: 'Markdown' }));

bot.command('imagen', async (ctx) => {
  const descripcion = sacarTexto(ctx.message.text);
  if (!descripcion) {
    await ctx.reply('Dime que imagen quieres. Ejemplo:\n/imagen un atardecer sobre el mar');
    return;
  }

  // Modo demo: no llamamos a ComfyDeploy, devolvemos una imagen de ejemplo.
  if (config.demoMode) {
    await ctx.reply('🧪 (modo demo) Generaria una imagen para: ' + descripcion);
    await ctx.replyWithPhoto(IMAGEN_DEMO, { caption: '(modo demo)' });
    return;
  }

  // Modo real: mejora el prompt (si hay DeepSeek) -> encola -> espera -> envia.
  await ctx.reply('🎨 Generando tu imagen... puede tardar hasta 2 minutos.');
  try {
    const promptFinal = await mejorarPrompt(descripcion);
    const runId = await encolarImagen(promptFinal);
    const url = await esperarImagen(runId);
    await ctx.replyWithPhoto(url, { caption: '✅ ¡Listo! Aqui tienes tu imagen.' });
  } catch (err) {
    const motivo = err instanceof Error ? err.message : String(err);
    await ctx.reply('😕 No pude generar la imagen.\nMotivo: ' + motivo);
  }
});

// Si un mensaje individual falla, lo registramos pero el bot sigue vivo.
bot.catch((err) => {
  console.error('⚠️  Error procesando un mensaje:', err);
});

async function iniciar(): Promise<void> {
  try {
    const yo = await bot.telegram.getMe();
    bot.botInfo = yo;
    console.log(
      `✅ Conectado como @${yo.username}. Modo: ${config.demoMode ? 'DEMO (sin gastar API)' : 'REAL'}.`,
    );
  } catch (err) {
    console.error(
      '\n❌ No pude conectar con Telegram. Revisa que TELEGRAM_TOKEN sea correcto.\n   Detalle: ' +
        (err instanceof Error ? err.message : String(err)) +
        '\n',
    );
    process.exit(1);
  }
  await bot.launch();
}

iniciar().catch((err) => {
  console.error('❌ Error al iniciar el bot:', err instanceof Error ? err.message : err);
  process.exit(1);
});

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
