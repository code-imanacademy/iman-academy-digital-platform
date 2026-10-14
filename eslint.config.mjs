// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T06:45Z | Version: 2 (2026-09-24T14:05Z: skip the git-ignored engineering/work/ folder)
// Lint rules (DP-028, DP-073). The module import-boundary rule of D-014 (eslint-plugin-boundaries,
// DP-029) is added when its DP- entry is accepted.
import tseslint from 'typescript-eslint'

export default tseslint.config(
  {
    ignores: [
      '.next/',
      'node_modules/',
      'map/',
      'tools/',
      'engineering/work/',
      '.githooks/',
      'src/payload-types.ts',
      'src/migrations/',
      'src/app/(payload)/',
      'next-env.d.ts',
    ],
  },
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
    },
  },
)
