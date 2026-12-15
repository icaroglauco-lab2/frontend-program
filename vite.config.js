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
      },
    },
  },
});
