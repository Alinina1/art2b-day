import { tournamentApiMiddleware } from './tournamentApiMiddleware.js';
import { authApiMiddleware } from './authHandlers.js';

/** API турнира и авторизации в dev-режиме Vite */
export function tournamentApiPlugin() {
  return {
    name: 'tournament-api',
    configureServer(server) {
      server.middlewares.use(authApiMiddleware);
      server.middlewares.use(tournamentApiMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(authApiMiddleware);
      server.middlewares.use(tournamentApiMiddleware);
    },
  };
}
