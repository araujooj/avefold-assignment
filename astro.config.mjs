import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  integrations: [react()],
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
    build: {
      // Keep the geometry library cached when only the card scene changes.
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: 'three-core', test: /three\.core\.js$/ },
              { name: 'three-webgl', test: /three\.module\.js$/ },
            ],
          },
        },
      },
    },
  },
});
