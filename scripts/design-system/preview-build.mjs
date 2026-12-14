// Builds the local Component Preview with its own Astro configuration and
// freezes the result like any other build. The production config is not used.
//   node scripts/design-system/preview-build.mjs --label <name> [--workspace .local/...]
import path from 'node:path';
import { parseArgs } from 'node:util';
import { freeze, report } from './build.mjs';
import { repoRoot } from './lib/fsutil.mjs';

export const PREVIEW_OUTPUT = '.local/design-system/preview/dist';

try {
  const { values } = parseArgs({ options: { label: { type: 'string' }, workspace: { type: 'string' } } });
  report(freeze({
    ...values,
    kind: 'preview',
    command: 'node node_modules/astro/bin/astro.mjs build --config scripts/design-system/preview/astro.config.mjs',
    outputDir: path.join(repoRoot, PREVIEW_OUTPUT)
  }));
} catch (error) {
  console.error(error.message);
  process.exit(2);
}
