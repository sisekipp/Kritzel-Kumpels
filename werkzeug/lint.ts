import type { UserConfig } from 'vite-plus';

type Lint = NonNullable<UserConfig['lint']>;

/** Verbietet Einfuhren aus höheren Schichten, siehe design.md, Entscheidung 10. */
function schicht(
  files: string[],
  verboten: string[],
  pakete: string[] = [],
): NonNullable<Lint['overrides']>[number] {
  return {
    files,
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: [...verboten, ...pakete], message: 'Verletzt die Schichten aus design.md.' },
          ],
        },
      ],
    },
  };
}

export const lint: Lint = {
  plugins: ['typescript', 'unicorn', 'import', 'oxc', 'promise'],
  categories: { correctness: 'error', suspicious: 'error', perf: 'error' },
  options: { typeAware: true, typeCheck: true },
  ignorePatterns: [
    '.agents/**',
    '.claude/**',
    '.cloudflare/**',
    'dist/**',
    'reports/**',
    'coverage/**',
  ],
  rules: {
    complexity: ['error', 8],
    'max-lines': ['error', { max: 200, skipBlankLines: false, skipComments: false }],
    'max-lines-per-function': ['error', { max: 40, skipBlankLines: true, skipComments: true }],
    'max-depth': ['error', 3],
    'max-params': ['error', 4],
    'import/no-cycle': 'error',
    'no-console': 'error',
    // toSorted fehlt in den Typen für Safari 16; sortiert wird immer eine Kopie
    'unicorn/no-array-sort': 'off',
    // `Phaser.Scene` ist die übliche Schreibweise und hält Namen wie `Math` eindeutig
    'import/no-named-as-default-member': 'off',
    'typescript/no-explicit-any': 'error',
    'typescript/no-non-null-assertion': 'error',
    'typescript/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
  },
  overrides: [
    schicht(['src/protokoll/**'], ['**/spiel/**', '**/worker/**'], ['phaser', 'cloudflare:*']),
    schicht(['src/worker/**'], ['**/spiel/**'], ['phaser']),
    schicht(['src/spiel/kern/**'], ['**/netz/**', '**/ansicht/**', '**/worker/**'], ['phaser']),
    schicht(['src/spiel/netz/**'], ['**/ansicht/**', '**/worker/**'], ['phaser']),
    schicht(
      ['src/spiel/dienst/**'],
      ['**/kern/**', '**/netz/**', '**/ansicht/**', '**/worker/**'],
      ['phaser'],
    ),
    schicht(['src/spiel/ansicht/**'], ['**/worker/**']),
    // Die Regel meint Array#fill und verwechselt es mit dem Füllen auf der Zeichenfläche
    {
      files: ['src/spiel/ansicht/papier/**'],
      rules: { 'unicorn/no-array-fill-with-reference-type': 'off' },
    },
    { files: ['tests/**'], rules: { 'max-lines-per-function': 'off' } },
    { files: ['cloudflare.config.ts'], rules: { 'import/no-namespace': 'off' } },
  ],
};
