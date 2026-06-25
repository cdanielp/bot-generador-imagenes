# 🎨 Bot generador de imágenes (Telegram + ComfyDeploy)

Bot de Telegram que recibe `/imagen <descripción>` y devuelve una imagen generada con
**ComfyDeploy**. Si configuras DeepSeek, primero mejora tu descripción automáticamente.

> Viene en **modo demo** de fábrica: funciona y responde con una imagen de ejemplo
> **sin necesidad de ninguna API key real**. Cuando quieras imágenes de verdad,
> pones tus claves y cambias `DEMO_MODE` a `false`.

---

## ✅ Qué necesitas antes de empezar

1. **Node.js 22** instalado. Para comprobarlo abre una terminal y escribe `node -v`
   (debe decir `v22...`).
2. **pnpm** instalado (`npm install -g pnpm` si no lo tienes).
3. **pm2** instalado (`npm install -g pm2`).
4. Una cuenta de **Telegram**.

---

## 🚀 Pasos para ponerlo a funcionar

### 1. Entra a la carpeta del proyecto
```bash
cd bot-generador-imagenes
```

### 2. Instala las dependencias
```bash
pnpm install
```

### 3. Crea tu archivo de configuración
Copia el archivo de ejemplo a uno real llamado `.env`:
```bash
cp .env.example .env
```

### 4. Llena el archivo `.env`
Abre `.env` con cualquier editor de texto y rellena los datos.
**Para la primera prueba NO necesitas tocar nada**: déjalo con `DEMO_MODE=true` y
solo pon tu `TELEGRAM_TOKEN`.

| Variable | ¿De dónde sale? |
|---|---|
| `TELEGRAM_TOKEN` | En Telegram, escríbele a **@BotFather**, manda `/newbot`, sigue los pasos y te dará un token largo. Cópialo aquí. |
| `COMFYDEPLOY_API_KEY` | En tu cuenta de **ComfyDeploy** → API Keys. Solo para modo real. |
| `COMFYDEPLOY_DEPLOYMENT_ID` | El **uuid** del deployment de tu workflow en ComfyDeploy. Solo para modo real. |
| `COMFYDEPLOY_INPUT_NAME` | El nombre del campo de texto de tu workflow (por defecto `prompt`). |
| `DEEPSEEK_API_KEY` | *Opcional.* Si la pones, mejora tu descripción antes de generar. Si la dejas vacía, no pasa nada. |
| `DEMO_MODE` | `true` = prueba sin gastar API. `false` = imágenes reales con ComfyDeploy. |

### 5. Compila el proyecto
```bash
pnpm build
```

### 6. Arráncalo con pm2
```bash
pm2 start ecosystem.config.js
```
Para ver que está vivo: `pm2 logs bot-generador-imagenes`
(deberías ver `✅ Conectado como @tu_bot`).

### 7. Pruébalo
Abre Telegram, busca tu bot por su nombre, y escríbele:
```
/start
/imagen un perro con lentes de sol en la playa
```
En modo demo te llegará una imagen de ejemplo con el texto `(modo demo)`.

---

## 🔁 Pasar a modo real (imágenes de verdad)

1. Llena `COMFYDEPLOY_API_KEY`, `COMFYDEPLOY_DEPLOYMENT_ID` y `COMFYDEPLOY_INPUT_NAME` en `.env`.
2. Cambia `DEMO_MODE=true` por `DEMO_MODE=false`.
3. Reinicia: `pm2 restart bot-generador-imagenes`.

---

## 🆘 Si algo falla

**1. Sale "Falta TELEGRAM_TOKEN en el archivo .env"**
No creaste el archivo `.env` o lo dejaste vacío. Haz `cp .env.example .env` y pega tu
token de @BotFather después del `=` en la línea `TELEGRAM_TOKEN=`.

**2. Sale "No pude conectar con Telegram"**
El token está mal copiado (le falta un pedazo o tiene espacios). Vuelve a @BotFather,
copia el token completo y pégalo de nuevo. Luego `pm2 restart bot-generador-imagenes`.

**3. En modo real dice "ComfyDeploy rechazó la solicitud"**
Revisa que `COMFYDEPLOY_API_KEY` y `COMFYDEPLOY_DEPLOYMENT_ID` sean correctos y que
`COMFYDEPLOY_INPUT_NAME` coincida **exactamente** con el nombre del input de texto de tu
workflow en ComfyDeploy.

---

## 📋 Comandos del bot
- `/start` o `/help` — muestra la ayuda.
- `/imagen <descripción>` — genera una imagen.

## 🛠️ Comandos útiles de pm2
- `pm2 logs bot-generador-imagenes` — ver lo que está pasando.
- `pm2 restart bot-generador-imagenes` — reiniciar tras cambiar el `.env`.
- `pm2 stop bot-generador-imagenes` — detener.
