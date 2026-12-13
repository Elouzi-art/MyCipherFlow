import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Multi-page build: index.html = landing page, app.html = workbench (React),
  // guide.html = standalone user guide (React)
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        app: path.resolve(__dirname, 'app.html'),
        guide: path.resolve(__dirname, 'guide.html'),
      },
      output: {
        // Libraries shared by the pages get a stable, explicit name ("vendor")
        // instead of being named after the first app file that imports them.
        manualChunks(id) {
          if (id.includes('node_modules')) return 'vendor';
        },
      },
    },
  },
});
