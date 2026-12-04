import { describe, expect, it } from 'vitest';

import { parseFragment } from 'src/parsers/parseMarkdown';

import { createMockFile, createMockStateManager } from './helpers/stateManager';

function findNode(node: any, predicate: (node: any) => boolean): any {
  if (predicate(node)) return node;
  for (const child of node.children || []) {
    const found = findNode(child, predicate);
    if (found) return found;
  }
  return null;
}

function parseLink(markdown: string, files: Record<string, any> = {}) {
  const { stateManager } = createMockStateManager({ files });
  const ast = parseFragment(stateManager as any, markdown);
  return {
    ast,
    link: findNode(ast, (node) => node.type === 'link' || node.type === 'embedLink'),
    trailing: findNode(ast, (node) => node.type === 'text' && node.value.includes('after')),
  };
}

describe('internal markdown links', () => {
  it('keeps parsing unresolved embeds with stats absent', () => {
    const { link, trailing } = parseLink('![alt](missing.md) after');

    expect(link.type).toBe('embedLink');
    expect(link.fileAccessor.target).toBe('missing.md');
    expect('stats' in link.fileAccessor).toBe(false);
    expect(trailing).toBeTruthy();
  });

  it('copies stats for resolved embeds', () => {
    const file = createMockFile('missing.md', { size: 123 });
    const { link } = parseLink('![alt](missing.md) after', { 'missing.md': file });

    expect(link.fileAccessor.stats).toEqual(file.stat);
  });

  it('preserves malformed percent escapes as raw fallback without throwing', () => {
    const { link, trailing } = parseLink('[label](bad%zz.md) after');

    expect(link.fileAccessor.target).toBe('bad%zz.md');
    expect(trailing).toBeTruthy();
  });

  it('decodes encoded markdown-link roots once', () => {
    const file = createMockFile('Folder/Note Name.md');
    const { link } = parseLink('[label](Folder/Note%20Name.md) after', {
      'Folder/Note Name.md': file,
    });

    expect(link.fileAccessor.target).toBe('Folder/Note Name.md');
  });

  it('splits literal subpaths before decoding and stores only the root', () => {
    const { link } = parseLink('[label](folder/note.md#heading) after');

    expect(link.fileAccessor.target).toBe('folder/note.md');
  });

  it.each([
    '[label](https://example.com/note.md) after',
    '[label](//example.com/note.md) after',
    '[label](%68ttp%3A%2F%2Fexample.com%2Fnote.md) after',
    '[label](%2F%2Fexample.com%2Fnote.md) after',
    '[label](note.txt) after',
    '[label]() after',
  ])('does not add internal metadata for excluded destination %s', (markdown) => {
    const { link } = parseLink(markdown);

    expect(link.fileAccessor).toBeUndefined();
  });

  it('keeps unresolved non-embed links free of linked-page metadata', () => {
    const { link } = parseLink('[label](missing.md) after');

    expect(link.fileAccessor).toMatchObject({ target: 'missing.md', isEmbed: false });
    expect(link.fileMetadata).toBeUndefined();
    expect(link.fileMetadataOrder).toBeUndefined();
  });
});
