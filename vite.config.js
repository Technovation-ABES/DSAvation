
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { handleApiNode } from './server/api.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function localApi() {
  return {
    name: 'dsavation-local-api',

    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api/')) {
          return next();
        }

        return handleApiNode(req, res).catch(next);
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Load environment variables
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''));

  // Load MONGODB_URI from .env.example if missing
  const envExamplePath = path.resolve(__dirname, '.env.example');

  if (!process.env.MONGODB_URI && fs.existsSync(envExamplePath)) {
    const envContent = fs.readFileSync(envExamplePath, 'utf8');

    const match = envContent.match(/^MONGODB_URI\s*=\s*(.*)$/m);

    if (match) {
      process.env.MONGODB_URI = match[1]
        .trim()
        .replace(/^["']|["']$/g, '');
    }
  }

  return {
    root: path.resolve(__dirname, 'client'),

    publicDir: path.resolve(__dirname, 'client/public'),

    build: {
      outDir: path.resolve(__dirname, 'dist'),
      emptyOutDir: true,
    },

    plugins: [
      react(),
      localApi(),
    ],
  };
});
