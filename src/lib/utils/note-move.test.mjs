import assert from 'node:assert/strict';
import test from 'node:test';
import { displayName, isNotebookExistsError, isNoteExistsError, moveNotes, replacedBy } from './note-move.ts';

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

test('a note never replaces one moved earlier in the same batch', async () => {
  const calls = [];
  const taken = await moveNotes(
    ['/v/A/x.md', '/v/B/X.md', '/v/B/y.md'],
    async (path, takenInBatch) => {
      calls.push([path, takenInBatch]);
      return takenInBatch ? '/v/C/X 1.md' : path.replace(/\/v\/[AB]\//, '/v/C/');
    },
    async () => {},
  );
  assert.deepEqual(taken, []);
  assert.deepEqual(calls, [['/v/A/x.md', false], ['/v/B/X.md', true], ['/v/B/y.md', false]]);
});

test('the replaced open note is found whatever the letter case or separators', () => {
  assert.ok(replacedBy('/v/Target/Note.md', '/v/Target/Note.md'));
  assert.ok(replacedBy('C:\\Vault\\Target\\Note.md', 'C:\\Vault\\Target\\note.md'));
  assert.ok(replacedBy('C:\\Vault\\Target\\Note.md', 'C:/Vault/Target/Note.md'));
  assert.ok(!replacedBy('/v/Target/Other.md', '/v/Target/Note.md'));
  assert.ok(!replacedBy(null, '/v/Target/Note.md'));
});
