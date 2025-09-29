const {
  react: baseEslint,
  getCodeEditorTypescriptEslintConfig,
} = require('@repo/eslint-base-isolated/eslint-config');

/** @type {import('@repo/eslint-base-isolated/types').EslintConfig} */
module.exports = [
  ...baseEslint,
  ...getCodeEditorTypescriptEslintConfig(__dirname),
  {
    ignores: [
      './.vercel/**',
      './.output/**',
      './src/tanstack-start.d.ts',
      './src/routeTree.gen.ts',
      './**/*.gen.ts',
    ],
  },
  /**
   * Disallows:
   *
   * - Import * as React from 'react';
   * - Import React from 'react';
   *
   * We should promote this to a global rule in frontend base repo, as part of
   * the base eslint config.
   *
   * @see https://github.com/jsx-eslint/eslint-plugin-react/issues/2628
   */
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "ImportDeclaration[source.value='react'] :matches(ImportDefaultSpecifier, ImportNamespaceSpecifier)",
          message:
            'Default React import not allowed since we use the TypeScript jsx-transform.  If you need a global type that collides with a React named export (such as `MouseEvent`), try using `globalThis.MouseHandler`.',
        },
      ],
      '@typescript-eslint/naming-convention': 'off',
    },
  },
];
