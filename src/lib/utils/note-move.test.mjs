import assert from 'node:assert/strict';
import test from 'node:test';
import { displayName, isNotebookExistsError, isNoteExistsError, moveNotes } from './note-move.ts';

test('moves free names, collects taken ones and keeps going after other failures', async (t) => {
  t.mock.method(console, 'error', () => {});
  const moved = [];
  const taken = await moveNotes(
    ['/v/A.md', '/v/B.md', '/v/C.md', '/v/D.md'],
    async (path) => {
      if (path === '/v/B.md' || path === '/v/D.md') throw 'note_exists';
      if (path === '/v/C.md') throw 'Permission denied';
      return path.replace('/v/', '/v/Target/');
    },
    async (oldPath, newPath) => { moved.push([oldPath, newPath]); },
  );
  assert.deepEqual(taken, ['/v/B.md', '/v/D.md']);
  assert.deepEqual(moved, [['/v/A.md', '/v/Target/A.md']]);
  assert.equal(console.error.mock.callCount(), 1);
});

test('stops when the follow-up step says so', async () => {
  const attempted = [];
  const taken = await moveNotes(
    ['/v/A.md', '/v/B.md'],
    async (path) => { attempted.push(path); return path; },
    async () => false,
  );
  assert.equal(taken, null);
  assert.deepEqual(attempted, ['/v/A.md']);
});

test('recognizes the conflict errors and names notes and notebooks on every platform', () => {
  assert.ok(isNoteExistsError('note_exists'));
  assert.ok(!isNoteExistsError('File exists (os error 17)'));
  assert.ok(isNotebookExistsError('notebook_exists'));
  assert.ok(!isNotebookExistsError('note_exists'));
  assert.equal(displayName('/vault/Work/Plan.md'), 'Plan');
  assert.equal(displayName('C:\\Vault\\Work\\Plan.md'), 'Plan');
  assert.equal(displayName('C:\\Vault\\Work'), 'Work');
  assert.equal(displayName('/vault/Work/'), 'Work');
});
