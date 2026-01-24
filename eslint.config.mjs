import js from '@eslint/js';
import globals from 'globals';
import pluginReact from 'eslint-plugin-react';
import prettierPlugin from 'eslint-plugin-prettier';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  // 🔹 Backend (Node.js)
  {
    files: ['apps/backend/**/*.{js,mjs,cjs}'], // adjust path if needed
    languageOptions: { globals: globals.node },
    extends: [js.configs.recommended],
    plugins: {
      prettier: prettierPlugin,
    },
    rules: {
      'prettier/prettier': 'error',
    },
  },

  // 🔹 Frontend (React in Browser)
  {
    files: ['apps/frontend/**/*.{js,jsx}'], // adjust path if needed
    languageOptions: { globals: globals.browser },
    plugins: {
      prettier: prettierPlugin,
      react: pluginReact,
    },
    extends: [js.configs.recommended, pluginReact.configs.flat.recommended],
    settings: {
      react: {
        version: 'detect',
      },
    },
    rules: {
      'prettier/prettier': 'error',
    },
  },
]);
