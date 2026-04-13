// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";

import tseslint from 'typescript-eslint'

export default tseslint.config({
  ignores: ['.next/**', 'node_modules/**', 'coverage/**'],
  files: ['**/*.{ts,tsx,js,jsx}'],
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      ecmaFeatures: {
        jsx: true,
      },
      project: {
        settings: {
          'import/resolver': {
            typescript: {
              alwaysTryTypes: true,
              project: './tsconfig.json',
            },
          },
        },
      },
    },
  },
  rules: {
    'no-debugger': 'error',
    'no-constant-condition': ['error', { checkLoops: false }],
  },
}, storybook.configs["flat/recommended"]);
