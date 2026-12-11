// @ts-check
import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import prettier from 'eslint-config-prettier'

export default tseslint.config(
  { ignores: ['coverage'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ['src/**/*.ts'],
    rules: {
      // Core never depends on the UI or app layer (see docs/tech/platform.md).
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'vue',
                'vue/*',
                '@vue/*',
                'nuxt',
                'nuxt/*',
                '#*',
                'pinia',
                '@nuxt/*',
                '@pinia/*',
              ],
              message: 'Core must not import Vue, Nuxt or app code.',
            },
            {
              group: ['@rock-and-scroll/web', '@rock-and-scroll/web/*', '**/apps/**'],
              message: 'Core must not import app code.',
            },
            {
              group: ['node:*'],
              message: 'Core must not use Node APIs; go through a platform service.',
            },
          ],
        },
      ],
    },
  },
  prettier,
)
