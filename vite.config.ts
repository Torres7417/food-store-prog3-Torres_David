import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        home: resolve(__dirname, 'src/pages/store/home/home.html'),
        cart: resolve(__dirname, 'src/pages/store/cart/cart.html'),
      },
    },
  },
  base: './',
  server: {
    port: 5173,
    open: '/src/pages/store/home/home.html',
  },
});