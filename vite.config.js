import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/sanity-images': {
        target: 'https://cdn.sanity.io/images',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/sanity-images/, ''),
        headers: {
          'Origin': 'https://studiodialect.com',
          'Referer': 'https://studiodialect.com/'
        }
      }
    }
  }
})
