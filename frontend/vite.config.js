import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})


// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'
// export default defineConfig({
//   plugins: [react()],
//   base: 'public/',  // ✅ assets load relative to index.html
//   build: {
//     outDir: 'dist',  // ✅ default, but keep it for clarity
//     emptyOutDir: true
//   }
// })

