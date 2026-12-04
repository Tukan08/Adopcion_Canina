import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
const isVercel = Boolean(process.env.VERCEL || process.env.VERCEL_URL)

export default defineConfig({
  base: isVercel ? '/' : '/Adopcion_Canina/',
  plugins: [react()],
})
