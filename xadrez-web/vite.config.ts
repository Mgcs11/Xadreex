import { resolve } from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';

function xadrezRewritePlugin(): Plugin {
  const rewrite = (req: IncomingMessage, _res: ServerResponse, next: () => void): void => {
    const url = req.url ?? '';
    const [pathname, search] = url.split('?');
    if (pathname === '/xadrez' || pathname === '/xadrez/') {
      req.url = search ? `/xadrez.html?${search}` : '/xadrez.html';
    } else if (pathname === '/conta' || pathname === '/conta/') {
      req.url = search ? `/conta.html?${search}` : '/conta.html';
    }
    next();
  };

  return {
    name: 'xadreex-route-rewrite',
    configureServer(server) {
      server.middlewares.use(rewrite);
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [xadrezRewritePlugin()],
  worker: {
    format: 'es',
  },
  build: {
    target: 'es2022',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        xadrez: resolve(__dirname, 'xadrez.html'),
        conta: resolve(__dirname, 'conta.html'),
      },
    },
  },
  test: {
    environment: 'happy-dom',
    include: ['tests/**/*.test.ts'],
    globals: false,
  },
});
