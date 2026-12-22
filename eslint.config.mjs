import angular from 'angular-eslint';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  {
    ignores: ['dist', 'out-tsc', 'tmp', 'scripts', '**/dist', 'projects/deployops', 'projects/mcp'],
  },
  {
    files: ['projects/**/*.ts'],
    extends: [tseslint.configs.recommended, angular.configs.tsRecommended],
    rules: {
      // Aliases keep names such as `disabled` and `aria-label` free for the public inputs.
      '@angular-eslint/no-input-rename': 'off',
      '@angular-eslint/no-output-rename': 'off',
      // OnPush is the default since Angular 22, so every `Eager` is written on purpose.
      '@angular-eslint/prefer-on-push-component-change-detection': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true },
      ],
    },
  },
  {
    files: ['projects/**/*.ts'],
    // Tests build templates from strings, which the template parser cannot follow.
    ignores: ['**/*.spec.ts'],
    processor: angular.processInlineTemplates,
  },
  {
    files: ['projects/**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {
      // frField connects labels, and directives such as frPaginationNext bring their own content.
      '@angular-eslint/template/label-has-associated-control': 'off',
      '@angular-eslint/template/elements-content': 'off',
    },
  },
  {
    files: ['projects/docs/**/*.html'],
    rules: {
      // The docs listen on wrappers for events of the links and buttons inside.
      '@angular-eslint/template/click-events-have-key-events': 'off',
      '@angular-eslint/template/interactive-supports-focus': 'off',
      '@angular-eslint/template/mouse-events-have-key-events': 'off',
    },
  },
);
