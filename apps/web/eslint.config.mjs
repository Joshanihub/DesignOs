import tseslint from 'typescript-eslint'
import nextPlugin from '@next/eslint-plugin-next'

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
  plugins: {
    '@next/next': nextPlugin,
  },
  rules: {
    'no-debugger': 'error',
    'no-constant-condition': ['error', { checkLoops: false }],
    '@next/next/no-img-element': 'off',
    '@next/next/no-page-custom-font': 'error',
  },
});
