import type { UserConfig } from 'vite-plus';

export const format: NonNullable<UserConfig['fmt']> = {
  singleQuote: true,
  printWidth: 100,
  ignorePatterns: ['.agents/**', '.claude/**', 'openspec/**', 'pnpm-lock.yaml'],
};
