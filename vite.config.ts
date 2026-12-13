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
    },
  },
});
