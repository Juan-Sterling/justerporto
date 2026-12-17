import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
            },
            {
              name: 'vendor-animation',
              test: /node_modules[\\/](gsap|motion|framer-motion|lenis)[\\/]/,
            },
            {
              name: 'vendor-three',
              test: /node_modules[\\/](three|qrcode)[\\/]/,
            },
          ],
        },
      },
    },
  },
})

