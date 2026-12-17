import react from '@vitejs/plugin-react'
import {defineConfig} from 'vite'

// Port 3334 avoids colliding with Sanity Studio (3333) and Next.js (3000)
// when all three dev servers run at the same time. strictPort makes Vite fail
// instead of silently picking another port, so the Dashboard dev URL stays correct.
export default defineConfig({
  plugins: [react()],
  server: {port: 3334, strictPort: true},
})
