import { promises as fsPromises } from 'node:fs';
import * as path from 'node:path';

import type { Plugin } from 'vite';

interface VercelOutputPluginOptions {
  packageName?: string;
  nodeVersion?: string;
}

const VERCEL_OUTPUT_DIR = '.vercel/output';

const FUNCTION_INDEX_CONTENT = "export { default } from './dist/server.js';";

const DEFAULT_PLUGIN_OPTIONS: Required<VercelOutputPluginOptions> = {
  packageName: 'tanstack-start',
  nodeVersion: '22.x',
};

/** @see https://vercel.com/docs/build-output-api/primitives#serverless-function-configuration */
const VERCEL_VC_CONFIG_BASE = {
  handler: 'index.mjs',
  launcherType: 'Nodejs',
  shouldAddHelpers: false,
  supportsResponseStreaming: true,
};

/** @see https://vercel.com/docs/build-output-api/configuration */
const VERCEL_OUTPUT_CONFIG = {
  version: 3,
  overrides: {},
  /**
   * 1. Prefer existing static files
   * 2. Route everything else to the tanstack function
   */
  routes: [{ handle: 'filesystem' }, { src: '/(.*)', dest: '/__tanstack' }],
};

const VERCEL_FUNCTION_PACKAGE_JSON_BASE = {
  version: '0.0.1',
  type: 'module',
  private: true,
};

export function createTanstackVercelOutputPlugin(
  userPluginOptions: VercelOutputPluginOptions = {},
): Plugin {
  const pluginOptions = { ...DEFAULT_PLUGIN_OPTIONS, ...userPluginOptions };

  return {
    name: 'tanstack-vercel-output',
    apply: 'build',
    config() {
      /**
       * Bundle node_module dependencies inside the final files instead of
       * relying on imports
       */
      return {
        ssr: {
          noExternal: true,
        },
      };
    },
    async writeBundle(buildOptions) {
      const distDir = String(buildOptions.dir);

      // Ensure vercel output directory exists
      await fsPromises.mkdir(VERCEL_OUTPUT_DIR, { recursive: true });

      switch (this.environment.name) {
        case 'client': {
          // Copy entire dist directory to vercel static directory
          await fsPromises.cp(distDir, path.join(VERCEL_OUTPUT_DIR, 'static'), {
            recursive: true,
          });
          break;
        }
        case 'ssr': {
          const tanstackFnDir = path.join(
            VERCEL_OUTPUT_DIR,
            'functions',
            '__tanstack.func',
          );

          // Create vercel function directory & output config file
          await Promise.all([
            fsPromises.mkdir(tanstackFnDir, { recursive: true }),
            fsPromises.writeFile(
              path.join(VERCEL_OUTPUT_DIR, 'config.json'),
              JSON.stringify(VERCEL_OUTPUT_CONFIG, null, 2),
            ),
          ]);

          await Promise.all([
            // Copy entire ssr dist directory to function dist
            fsPromises.cp(distDir, path.join(tanstackFnDir, 'dist'), {
              recursive: true,
            }),
            // Write all vercel config files in parallel
            fsPromises.writeFile(
              path.join(tanstackFnDir, 'index.mjs'),
              FUNCTION_INDEX_CONTENT,
            ),
            fsPromises.writeFile(
              path.join(tanstackFnDir, 'package.json'),
              JSON.stringify(
                {
                  name: pluginOptions.packageName,
                  ...VERCEL_FUNCTION_PACKAGE_JSON_BASE,
                },
                null,
                2,
              ),
            ),
            fsPromises.writeFile(
              path.join(tanstackFnDir, '.vc-config.json'),
              JSON.stringify(
                {
                  runtime: `nodejs${pluginOptions.nodeVersion}`,
                  ...VERCEL_VC_CONFIG_BASE,
                },
                null,
                2,
              ),
            ),
          ]);
          break;
        }
      }
    },
  };
}
