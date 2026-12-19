import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createContext, Script } from 'node:vm';
import { parse } from 'svelte/compiler';

const source = await readFile(
  new URL('../src/lib/components/Sidebar.svelte', import.meta.url),
  'utf8'
);
const ast = parse(source, { modern: true });

const COUNT_CLASSES = ['notebook-count', 'tag-count'];

function className(node) {
  const attribute = node.attributes?.find((item) => item.type === 'Attribute' && item.name === 'class');
  return Array.isArray(attribute?.value) ? attribute.value.map((part) => part.data ?? '').join('') : '';
}

function children(node) {
  return [
    node.fragment,
    node.body,
    node.consequent,
    node.alternate,
    node.pending,
    node.then,
    node.catch
  ].filter(Boolean).flatMap((fragment) => fragment.nodes ?? []);
}

// Every count element in the markup with the {#if} blocks that wrap it, innermost last.
function countElements(nodes, ifTests = [], found = []) {
  for (const node of nodes) {
    if (COUNT_CLASSES.some((name) => className(node).split(/\s+/).includes(name))) {
      found.push({ className: className(node), ifTests });
    }
    const nextTests = node.type === 'IfBlock'
      ? [...ifTests, source.slice(node.test.start, node.test.end)]
      : ifTests;
    countElements(children(node), nextTests, found);
  }
  return found;
}

const showNoteCountsDeclaration = ast.instance.content.body
  .filter((node) => node.type === 'VariableDeclaration')
  .flatMap((node) => node.declarations)
  .find((declaration) => declaration.id.name === 'showNoteCounts');

function showNoteCounts(appConfig) {
  assert.ok(showNoteCountsDeclaration, 'Sidebar must declare showNoteCounts');
  const argument = showNoteCountsDeclaration.init.arguments[0];
  const script = new Script(`(${source.slice(argument.start, argument.end)})`);
  return script.runInContext(createContext({ $appConfig: appConfig }));
}

test('note counts stay visible when the setting is on or missing', () => {
  assert.equal(showNoteCounts(null), true);
  assert.equal(showNoteCounts({}), true);
  assert.equal(showNoteCounts({ show_note_counts: true }), true);
});

test('note counts are hidden when the setting is off', () => {
  assert.equal(showNoteCounts({ show_note_counts: false }), false);
});

test('every sidebar count is rendered only when showNoteCounts is true', () => {
  const counts = countElements(ast.fragment.nodes);
  assert.deepEqual(
    [...new Set(counts.map((count) => count.className))].sort(),
    COUNT_CLASSES,
    'expected notebook and tag counts in the sidebar'
  );
  for (const count of counts) {
    assert.equal(count.ifTests.at(-1), 'showNoteCounts', `${count.className} must be wrapped in {#if showNoteCounts}`);
  }
});
