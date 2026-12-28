import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [tailwindcss(), svelte()],
  // The browser stores results per address, so the port must not change between runs.
  server: { port: 5173, strictPort: true },
})
