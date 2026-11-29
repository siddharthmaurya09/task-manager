import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative asset paths make this app deployable to GitHub Pages project sites
// without needing to hard-code the repository name.
export default defineConfig({
  plugins: [react()],
  base: './',
});
