import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['node_modules/**', '.wrangler/**', '**/.wrangler/**'] },
  js.configs.recommended,
  { files: ['**/*.mjs'], languageOptions: { globals: globals.node } },
  { files: ['**/render-images.mjs', '**/e2e/*.mjs', '**/video/film.mjs'], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
  { files: ['js/**/*.js', '**/js/**/*.js'], languageOptions: { globals: globals.browser, sourceType: 'script' } },
  { files: ['functions/**/*.js', '**/functions/**/*.js'], languageOptions: { globals: { ...globals.worker, ...globals.serviceworker }, sourceType: 'module' } },
  { rules: { 'no-unused-vars': 'error', eqeqeq: 'error', 'prefer-const': 'error' } },
];
