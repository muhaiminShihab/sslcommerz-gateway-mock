import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { readConfig } from './server/config.ts';
import { createMockHandler } from './server/handler.ts';

/** Serves the mock API from the dev server, so "npm run dev" is a complete gateway. */
function mockApi(): Plugin {
  return {
    name: 'sslcommerz-mock-api',
    configureServer(server) {
      const mock = createMockHandler(readConfig(process.env, '.data/dev-sessions.json'));
      server.middlewares.use((request, response, next) => {
        mock.handle(request, response).then((handled) => handled || next(), next);
      });
      server.httpServer?.once('close', () => mock.gateway.close());
    },
  };
}

export default defineConfig({
  // Relative asset paths let one build run at any path. See <base> in index.html.
  base: './',
  plugins: [react(), tailwindcss(), mockApi()],
  resolve: { tsconfigPaths: true },
  server: { port: 5173 },
});
