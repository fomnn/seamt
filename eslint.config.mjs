import antfu from '@antfu/eslint-config'
// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  antfu({
    typescript: true,
    vue: true,
    stylistic: true,
    rules: {
      'vue/max-attributes-per-line': ['warn', {
        singleline: { max: 2 },
        multiline: { max: 1 },
      }],
      'vue/attributes-order': ['warn', {
        alphabetical: true,
      }],
      'vue/html-closing-bracket-newline': [
        'error',
        {
          singleline: 'never',
          multiline: 'always',
          selfClosingTag: {
            singleline: 'never',
            multiline: 'always',
          },
        },
      ],
      'vue/singleline-html-element-content-newline': ['error', {
        ignoreWhenNoAttributes: true,
        ignoreWhenEmpty: true,
        ignores: ['pre', 'textarea', 'span'],
        externalIgnores: [],
      }],
      'node/prefer-global/process': 'off',
      'no-console': 'off',
    },
  }),
)
