import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
export default defineConfig({
  assetsInclude: ['**/*.gz'],
  build: { outDir: 'dist/client', target: 'es2022', reportCompressedSize: false },
  server: { host: '127.0.0.1', allowedHosts: ['terminal.local'] },
  plugins: [
    react(),
    viteSingleFile(),
    {
      name: 'offline-privacy',
      apply: 'build',
      transformIndexHtml(html) {
        return html.replace(
          '<head>',
          `<head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'">`,
        )
      },
    },
  ],
})
