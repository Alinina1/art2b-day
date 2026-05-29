import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { tournamentApiPlugin } from './server/vite-plugin-tournament-api.js';

/** Если открываете через ngrok — задайте URL перед npm run dev (см. README) */
const ngrokOrigin = process.env.NGROK_ORIGIN;

export default defineConfig({
  plugins: [react(), tournamentApiPlugin()],
  server: {
    host: true,
    port: 5173,
    allowedHosts: [
      'localhost',
      '.ngrok-free.dev',
      '.ngrok-free.app',
      '.ngrok.io',
    ],
    // Без этого с телефона через ngrok часто белый экран (скрипты с localhost)
    ...(ngrokOrigin ? { origin: ngrokOrigin } : {}),
    hmr: ngrokOrigin
      ? {
          protocol: 'wss',
          host: new URL(ngrokOrigin).hostname,
          clientPort: 443,
        }
      : false,
  },
  preview: {
    host: true,
    port: 4173,
    allowedHosts: [
      'localhost',
      '.ngrok-free.dev',
      '.ngrok-free.app',
      '.ngrok.io',
    ],
  },
});
