import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readOptions } from '../server/cli-args.ts';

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
