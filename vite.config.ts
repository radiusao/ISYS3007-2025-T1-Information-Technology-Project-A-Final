import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/',
  server: {
    allowedHosts: ['730f-2001-8003-e82e-8f00-2a84-4159-3f2c-9d3d.ngrok-free.app']
  }
})
