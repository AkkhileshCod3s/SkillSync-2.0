import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// No proxy any more: the browser talks to Supabase directly
// (address + key come from the .env file, see .env.example).
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',        // fake browser so React components can be tested
    globals: true,               // describe / it / expect without imports
    setupFiles: './src/setupTests.js',
  },
})
