import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

test('web shell files and shared design tokens exist', () => {
  assert.equal(existsSync(resolve(process.cwd(), 'src/app/page.tsx')), true);
  assert.equal(existsSync(resolve(process.cwd(), 'src/app/login/page.tsx')), true);
  assert.equal(
    existsSync(resolve(process.cwd(), '../../packages/shared/src/design-tokens/tokens.json')),
    true,
  );
});
