import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    rolldownOptions: {
      input: {
        javascript: resolve(import.meta.dirname, 'index.html'),
        lite: resolve(import.meta.dirname, 'lite/index.html'),
        tarefas: resolve(import.meta.dirname, 'tarefas/index.html'),
        leituras: resolve(import.meta.dirname, 'examples/leituras/index.html'),
        foco: resolve(import.meta.dirname, 'examples/foco/index.html'),
      },
    },
  },
});
