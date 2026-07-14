import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    // Ensure only one copy of React is bundled (required for lucide-react >=1.x)
    dedupe: ['react', 'react-dom'],
  },
})
