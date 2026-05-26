import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [svelte()],
  build: {
    lib: {
      entry: 'src/lib/Carrito.svelte',
      name: 'YaluCarrito',
      formats: ['iife'], // IIFE permite cargar el script directamente en el HTML
      fileName: 'carrito' // Esto generará carrito.js
    }
  }
});