import assert from 'node:assert/strict';
import test from 'node:test';

const { decodeBuiltinNotebookIcon, decodeNotebookIcon, encodeBuiltinNotebookIcon } = await import(
  new URL('./notebook-icons.ts', import.meta.url)
);

test('encodes a builtin notebook icon with an optional color', () => {
  assert.equal(encodeBuiltinNotebookIcon('star'), 'builtin:star');
  assert.equal(encodeBuiltinNotebookIcon('star', null), 'builtin:star');
  assert.equal(encodeBuiltinNotebookIcon('star', '#E11D48'), 'builtin:star#e11d48');
  assert.equal(encodeBuiltinNotebookIcon('star', 'red'), 'builtin:star');
});

test('decodes notebook icons with and without a color', () => {
  assert.deepEqual(decodeNotebookIcon('builtin:star'), { icon: 'star', color: null });
  assert.deepEqual(decodeNotebookIcon('builtin:star#e11d48'), { icon: 'star', color: '#e11d48' });
  assert.deepEqual(decodeNotebookIcon('builtin:star#nope'), { icon: 'star', color: null });
});

test('colors the default notebook glyph without an icon', () => {
  assert.equal(encodeBuiltinNotebookIcon(null, '#E11D48'), 'builtin:#e11d48');
  assert.deepEqual(decodeNotebookIcon('builtin:#e11d48'), { icon: null, color: '#e11d48' });
  assert.equal(decodeNotebookIcon('builtin:'), null);
  assert.equal(decodeNotebookIcon('builtin:#nope'), null);
});

test('ignores custom images and unknown builtin icons', () => {
  assert.equal(decodeNotebookIcon(null), null);
  assert.equal(decodeNotebookIcon('.helixnotes/attachments/icon#1.png'), null);
  assert.equal(decodeNotebookIcon('builtin:unknown#e11d48'), null);
});

test('tag icons stay uncolored builtin ids', () => {
  assert.equal(decodeBuiltinNotebookIcon('builtin:star'), 'star');
  assert.equal(decodeBuiltinNotebookIcon('builtin:star#e11d48'), null);
});

test('only the first icons are common', async () => {
  const { isCommonNotebookIcon } = await import(new URL('./notebook-icons.ts', import.meta.url));
  assert.equal(isCommonNotebookIcon(null), true);
  assert.equal(isCommonNotebookIcon('code'), true);
  assert.equal(isCommonNotebookIcon('flask'), false);
  assert.equal(isCommonNotebookIcon('pen'), false);
});

test('generic nesting icons are offered in the picker and decode from saved values', async () => {
  const { NOTEBOOK_ICON_OPTIONS, isCommonNotebookIcon } = await import(new URL('./notebook-icons.ts', import.meta.url));
  const ids = NOTEBOOK_ICON_OPTIONS.map((option) => option.id);
  for (const icon of ['papers', 'layers', 'folders', 'subfolder']) {
    assert.ok(ids.includes(icon), `${icon} is missing from the picker`);
    assert.equal(isCommonNotebookIcon(icon), false);
    assert.deepEqual(decodeNotebookIcon(`builtin:${icon}#e11d48`), { icon, color: '#e11d48' });
  }
  assert.deepEqual(ids.slice(0, 8), ['book', 'folder', 'briefcase', 'home', 'star', 'heart', 'lightbulb', 'code']);
});

test('the generic nesting icons have their own glyphs', async () => {
  const { readFile } = await import('node:fs/promises');
  const glyph = await readFile(new URL('../components/NotebookGlyph.svelte', import.meta.url), 'utf8');
  for (const icon of ['papers', 'layers', 'folders', 'subfolder']) {
    assert.ok(glyph.includes(`{:else if icon === '${icon}'}`), `${icon} has no glyph`);
  }
});
