import * as esbuild from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chmodSync } from 'node:fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');

async function build() {
  await esbuild.build({
    entryPoints: [path.join(repoRoot, 'src/cli.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node22',
    outfile: path.join(repoRoot, 'dist/cli.js'),
    banner: {
      js: '#!/usr/bin/env node',
    },
    packages: 'external',
  });

  chmodSync(path.join(repoRoot, 'dist/cli.js'), 0o755);
  console.log('CLI built successfully to dist/cli.js');
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
