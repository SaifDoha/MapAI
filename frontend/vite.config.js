import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages sert la démo depuis /MapAI/
  base: process.env.VITE_BASE ?? '/',
  build: { target: 'es2022' },
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
})
