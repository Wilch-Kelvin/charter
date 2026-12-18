/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import pkg from './package.json' with { type: 'json' }

// Plain Vite defaults (localhost:5173). The old Replit settings bound to
// 0.0.0.0 with `allowedHosts: true`, which turns off Vite's DNS-rebinding
// protection; run `npm run dev -- --host` when you want to test on a phone.
export default defineConfig({
  plugins: [react()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  // Relative asset paths so the build works from any static host or sub-path.
  base: './',
  test: {
    // Core and storage are pure TypeScript, so tests need no browser DOM.
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
