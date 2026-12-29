import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const rootDir = resolve(process.cwd());
const relOpenapiPath = 'openapi/openapi.json';
const relTsOutSchema = 'src/generated/ts/schema.d.ts';
const relDartOutDir = 'src/generated/dart';

if (!existsSync(resolve(rootDir, relOpenapiPath))) {
  throw new Error(`OpenAPI spec not found at ${relOpenapiPath}. Run pnpm openapi:export first.`);
}

mkdirSync(resolve(rootDir, 'src/generated/ts'), { recursive: true });
mkdirSync(resolve(rootDir, relDartOutDir), { recursive: true });

const isWin = process.platform === 'win32';
const pnpmCmd = isWin ? 'pnpm.cmd' : 'pnpm';

// 1. Generate TypeScript OpenAPI schema types via openapi-typescript
execFileSync(
  pnpmCmd,
  ['exec', 'openapi-typescript', relOpenapiPath, '-o', relTsOutSchema],
  { stdio: 'inherit', shell: isWin },
);

writeFileSync(
  resolve(rootDir, 'src/generated/ts/index.ts'),
  `import createClient from 'openapi-fetch';
import type { paths } from './schema.js';

export type { paths };

export function createHrmsApiClient(baseUrl: string) {
  return createClient<paths>({ baseUrl });
}
`,
  'utf8',
);

// 2. Generate Dart Dio client via @openapitools/openapi-generator-cli
execFileSync(
  pnpmCmd,
  [
    'exec',
    'openapi-generator-cli',
    'generate',
    '-i',
    relOpenapiPath,
    '-g',
    'dart-dio',
    '-o',
    relDartOutDir,
    '--additional-properties=pubName=hrms_api_client,pubVersion=0.1.0,nullableFields=true',
  ],
  { stdio: 'inherit', shell: isWin },
);

process.stdout.write('Generated TypeScript and Dart API clients in packages/shared/src/generated.\n');
