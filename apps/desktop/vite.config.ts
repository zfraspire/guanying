import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    // 直接引用源码，避免 Rollup 对 CJS 动态导出的静态分析限制
    alias: {
      '@guanying/core': new URL('../../packages/core/src/index.ts', import.meta.url).pathname,
      '@guanying/design': new URL('../../packages/design/src/index.ts', import.meta.url).pathname,
    },
  },
  base: './',
  server: { port: 5173, strictPort: true },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
