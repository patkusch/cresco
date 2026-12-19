import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readNames, readNumber, readOptions } from '../server/cli-args.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const script = (name: string, args: string[], env: Record<string, string> = {}) =>
  spawnSync(process.execPath, [join(ROOT, 'scripts', name), ...args], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, ...env } });

const spec = { values: ['only', 'months'], flags: ['fresh'] };

test('known options are read: a value after =, a flag on its own', () => {
  assert.deepEqual(readOptions(['--only=mcp,rust', '--fresh'], spec), { only: 'mcp,rust', fresh: true });
  assert.deepEqual(readOptions([], spec), {});
});

test('a mistyped option stops the run instead of being ignored', () => {
  assert.throws(() => readOptions(['--onyl=mcp'], spec), /unknown option --onyl.*--only/);
  assert.throws(() => readOptions(['--forse'], { flags: ['force'] }), /unknown option --forse/);
});

test('an option that needs a value, given without one, stops the run', () => {
  assert.throws(() => readOptions(['--only', 'mcp'], spec), /--only needs a value/);
  assert.throws(() => readOptions(['--only='], spec), /--only needs a value/);
});

test('a flag given a value, or a word with no dashes, stops the run', () => {
  assert.throws(() => readOptions(['--fresh=no'], spec), /--fresh takes no value/);
  assert.throws(() => readOptions(['mcp'], spec), /unexpected argument "mcp"/);
});

test('a number is read, left out means the default, and anything else stops the run', () => {
  assert.equal(readNumber('--months', '12', 8), 12);
  assert.equal(readNumber('--months', undefined, 8), 8);
  assert.equal(readNumber('MONTHS', '', 8), 8);
  assert.equal(readNumber('--scale', '0.5', 1, { whole: false }), 0.5);
  for (const bad of ['abc', '0', '-3', '1.5', '12months', 'Infinity']) {
    assert.throws(() => readNumber('--months', bad, 8), /--months must be a whole number above 0/, bad);
  }
});

test('holdout stops on a scale that is not a number', () => {
  const r = script('holdout.ts', ['--only=github', '--scale=abc']);
  assert.equal(r.status, 2, r.stdout);
  assert.match(r.stderr, /--scale must be a number above 0, not "abc"/);
});

test('--only takes known names, and a typo stops the run', () => {
  assert.deepEqual(readNames('--only', 'mcp, rust', ['mcp', 'rust', 'go']), ['mcp', 'rust']);
  assert.equal(readNames('--only', undefined, ['mcp']), null);
  assert.throws(() => readNames('--only', 'mcp,rsut', ['mcp', 'rust']), /--only does not know "rsut". Choose from: mcp, rust/);
});

test('holdout and github-topics stop on an unknown name before doing any work', () => {
  const r = script('holdout.ts', ['--only=githb']);
  assert.equal(r.status, 2, r.stdout);
  assert.match(r.stderr, /--only does not know "githb"\. Choose from: .*github/);
});

test('the settings that take a number stop the run when they are not one', () => {
  const offline = ['--import', join(ROOT, 'test', 'helpers', 'stub-hn.mjs'), join(ROOT, 'scripts', 'backfill.ts')];
  const dir = mkdtempSync(join(tmpdir(), 'cresco-setting-'));
  const r = spawnSync(process.execPath, offline, {
    cwd: ROOT, encoding: 'utf8', env: { ...process.env, CRESCO_DATA_DIR: dir, BACKFILL_MONTHS: 'eight' },
  });
  rmSync(dir, { recursive: true, force: true });
  assert.equal(r.status, 2, r.stderr);
  assert.match(r.stderr, /BACKFILL_MONTHS must be a whole number above 0, not "eight"/);
});
