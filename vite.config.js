import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Plain Vite defaults (localhost:5173). The old Replit settings bound to
// 0.0.0.0 with `allowedHosts: true`, which turns off Vite's DNS-rebinding
// protection; run `npm run dev -- --host` when you want to test on a phone.
export default defineConfig({
  plugins: [react()],
  // Relative asset paths so the build works from any static host or sub-path.
  base: './',
})
