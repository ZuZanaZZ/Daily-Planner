import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pages serves the site from /Daily-Planner/, not from the domain root.
  base: '/Daily-Planner/',
  plugins: [react()],
});
