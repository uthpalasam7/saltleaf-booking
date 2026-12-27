import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The page calls /api on its own address, and Vite passes it on to the booking
// service. changeOrigin stays false, so the service sees a same-origin request.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': { target: 'http://localhost:8080', changeOrigin: false } },
  },
})
