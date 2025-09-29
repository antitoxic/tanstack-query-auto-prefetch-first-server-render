import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin';
import viteReact from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import tsConfigPaths from 'vite-tsconfig-paths';

import { createTanstackVercelOutputPlugin } from './vite-plugin-tanstack-vercel-output';

export default defineConfig({
  server: {
    port: 3000,
  },
  plugins: [
    vanillaExtractPlugin(),
    tsConfigPaths({
      projects: ['./tsconfig.json'],
    }),
    tanstackStart({
      srcDirectory: 'src',
      start: { entry: './start.tsx' },
      server: { entry: './server.ts' },
    }),
    createTanstackVercelOutputPlugin({
      packageName: 'pet-rpg-prod',
      nodeVersion: '22.x',
    }),
    // vercel(),
    // netlify(),

    viteReact(),
  ],
});
