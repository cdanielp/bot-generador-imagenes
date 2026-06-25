// Configuracion de PM2. PM2 mantiene el bot encendido y lo reinicia si se cae.
// Se usa con:  pm2 start ecosystem.config.js
module.exports = {
  apps: [
    {
      name: 'bot-generador-imagenes',
      script: 'dist/index.js',
      cwd: __dirname,
      instances: 1,
      autorestart: true,
      max_restarts: 10,
      watch: false,
      env: {
        NODE_ENV: 'production',
        // Oculta un aviso interno de Node ("punycode") que no afecta al bot,
        // para que los logs se vean limpios.
        NODE_OPTIONS: '--no-deprecation',
      },
    },
  ],
};
