// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  base: '/',
  output: 'static',
  trailingSlash: 'always',
  vite: {
    server: {
      allowedHosts: true,
    },
  },
});
