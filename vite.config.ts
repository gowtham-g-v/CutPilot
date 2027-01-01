import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { cpSync, existsSync } from 'node:fs';
import { createApi } from './server/api.mjs';

const api = () => createApi(process.env.CUTPILOT_DB ?? 'data/cutpilot.db');

// The person cut-out runtime is served from our own origin rather than a CDN.
if (!existsSync('public/mediapipe')) cpSync('node_modules/@mediapipe/tasks-vision/wasm', 'public/mediapipe', { recursive: true });

// Cross-origin isolation lets the speech model use several CPU threads.
const headers = { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'credentialless' };

export default defineConfig({
  plugins: [react(), { name: 'cutpilot-api', configureServer(s) { s.middlewares.use(api()); }, configurePreviewServer(s) { s.middlewares.use(api()); } }],
  server: { headers, watch: { ignored: ['**/data/**'] } },
  preview: { headers },
  worker: { format: 'es' },
  optimizeDeps: { exclude: ['@huggingface/transformers'] },
});
