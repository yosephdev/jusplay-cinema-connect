import { defineConfig, type ViteDevServer } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { pathToFileURL } from 'url';
import type { IncomingMessage, ServerResponse } from 'http';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  // Simple dev-only API middleware to demonstrate server-side DB access.
  // This runs only in the Vite dev server and is intended as a PoC.
  configureServer: async (server: ViteDevServer) => {
    // Dynamically import the server-side Postgres client so it's only loaded in dev server context
    const clientPath = pathToFileURL(path.resolve(__dirname, 'src/integrations/postgres/client.ts')).href;
    const pgClient = await import(clientPath);
    const { pool } = pgClient;

    server.middlewares.use(async (req: IncomingMessage & { url?: string }, res: ServerResponse, next: (err?: unknown) => void) => {
      if (!req.url) return next();

      // Only handle /api/* here and forward other requests to next middleware
      if (!req.url.startsWith('/api/')) return next();

      try {
        // Map path to handler module under src/server/api
        const url = new URL(req.url!, `http://localhost`);
        const pathname = url.pathname; // e.g. /api/auth/register or /api/movies

        // Normalize to module path. Remove leading /api/
        const routePath = pathname.replace(/^\/api\//, '');
        // Build module file path for handler (e.g. src/server/api/auth/register -> src/server/api/auth/register.ts)
        const handlerModulePath = pathToFileURL(path.resolve(__dirname, 'src', 'server', 'api', ...routePath.split('/')) + '.ts').href;

        // Dynamically import the handler module
        const mod = await import(handlerModulePath);
        const handler = mod.default;
        if (typeof handler !== 'function') {
          res.writeHead(404, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: 'Not found' }));
          return;
        }

        // Call the handler. Handlers follow (req,res) signature and are responsible for setting headers/status.
        await handler(req, res);
      } catch (err) {
        const message = err && (err as Error).message ? (err as Error).message : String(err);
        res.writeHead(500, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: message }));
      }
    });
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
