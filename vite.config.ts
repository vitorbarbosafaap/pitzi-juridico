import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import dotenv from 'dotenv'
import { apiDevServer } from './vite-plugins/apiDevServer.js'

dotenv.config()

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), apiDevServer()],
})
