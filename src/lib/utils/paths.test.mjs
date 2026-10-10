import assert from 'node:assert/strict';
import test from 'node:test';
import { isNetworkPath, networkPathWithin, resolveFileReference, resolveVaultFilePath } from './paths.ts';

test('network paths are recognized by their text', () => {
  for (const path of ['\\\\host\\share\\r.pdf', '//host/share/r.pdf', '\\\\?\\UNC\\host\\share', '//?/unc/host/share']) {
    assert.equal(isNetworkPath(path), true, path);
  }
  for (const path of ['C:\\Users\\me\\note.md', 'C:/Users/me/note.md', '\\\\?\\C:\\Users\\me', '/home/me/note.md', 'relative/note.md', '']) {
    assert.equal(isNetworkPath(path), false, path);
  }
});

test('a network path counts as inside a folder only by its own text', () => {
  const roots = ['\\\\nas\\notes\\Vault', 'C:/Users/me/Vault', null];
  assert.equal(networkPathWithin('//NAS/notes/vault/sub/a.png', roots), true);
  assert.equal(networkPathWithin('\\\\?\\UNC\\nas\\notes\\Vault\\a.png', roots), true);
  assert.equal(networkPathWithin('//nas/notes/Vault2/a.png', roots), false);
  assert.equal(networkPathWithin('//nas/notes/Vault/../../other/a.png', roots), false);
  assert.equal(networkPathWithin('//evil/share/a.png', roots), false);
});

test('on Windows a reference to a network path outside the vault resolves to no file', () => {
  const vault = 'C:/Users/me/Vault';
  const note = 'C:/Users/me/Vault/Folder/note.md';
  for (const target of ['//evil/share/r.pdf', '\\\\evil\\share\\r.pdf', '//evil/share/image.png', '%2F%2Fevil/share/x.png']) {
    assert.equal(resolveFileReference(target, note, vault, true).path, '', target);
  }
  // Ordinary references are untouched.
  assert.equal(resolveVaultFilePath('image.png', note, vault, true), 'C:/Users/me/Vault/Folder/image.png');
  assert.equal(resolveVaultFilePath('.helixnotes/attachments/a.png', note, vault, true), 'C:/Users/me/Vault/.helixnotes/attachments/a.png');
  assert.equal(resolveVaultFilePath('C:/Users/me/Pictures/a.png', note, vault, true), 'C:/Users/me/Pictures/a.png');
});

test('a vault or an opened note on a network share keeps working on Windows', () => {
  const vault = '\\\\nas\\notes\\Vault';
  const note = '\\\\nas\\notes\\Vault\\Folder\\note.md';
  assert.equal(resolveVaultFilePath('image.png', note, vault, true), '//nas/notes/Vault/Folder/image.png');
  assert.equal(resolveVaultFilePath('//nas/notes/Vault/other.png', note, vault, true), '//nas/notes/Vault/other.png');
  assert.equal(resolveVaultFilePath('//nas/notes/Elsewhere/x.png', note, vault, true), '');
  // A note opened from outside any vault: its own folder is allowed.
  assert.equal(resolveVaultFilePath('pic.png', '\\\\files\\home\\me\\note.md', null, true), '//files/home/me/pic.png');
  assert.equal(resolveVaultFilePath('//other/share/pic.png', '\\\\files\\home\\me\\note.md', null, true), '');
});

test('elsewhere a path starting with two slashes stays an ordinary local path', () => {
  assert.equal(resolveVaultFilePath('//home/me/pic.png', '/home/me/Vault/note.md', '/home/me/Vault', false), '//home/me/pic.png');
});
