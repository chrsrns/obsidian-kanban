import { describe, expect, it } from 'vitest';

import { buildLinkToDailyNote } from 'src/helpers';
import { buildDailyNoteMarkdownLink } from 'src/helpers/dailyNoteLink';
import { dailyNoteSettingsState } from './mocks/dailyNotes';

describe('daily-note markdown link generation', () => {
  it('keeps wikilink generation unchanged when markdown links are disabled', () => {
    expect(buildLinkToDailyNote({ vault: { getConfig: () => false } } as any, '2024-01-01')).toBe(
      '[[2024-01-01]]'
    );
  });

  it('is used by buildLinkToDailyNote when markdown links are enabled', () => {
    const originalFolder = dailyNoteSettingsState.folder;
    dailyNoteSettingsState.folder = '100%/#notes?';
    try {
      expect(
        buildLinkToDailyNote({ vault: { getConfig: () => true } } as any, '2024-01-01')
      ).toBe('[2024-01-01](<100%25/%23notes%3F/2024-01-01.md>)');
    } finally {
      dailyNoteSettingsState.folder = originalFolder;
    }
  });

  it('preserves nested folder slashes and encodes spaces', () => {
    expect(buildDailyNoteMarkdownLink('2024-01-01', 'Daily notes/2024')).toBe(
      '[2024-01-01](<Daily%20notes/2024/2024-01-01.md>)'
    );
  });

  it('encodes percent, hash, and question mark in paths', () => {
    expect(buildDailyNoteMarkdownLink('2024-01-01', '100%/#notes?')).toBe(
      '[2024-01-01](<100%25/%23notes%3F/2024-01-01.md>)'
    );
  });

  it('angle-wraps destinations containing parentheses', () => {
    expect(buildDailyNoteMarkdownLink('2024-01-01', 'Daily (notes)')).toBe(
      '[2024-01-01](<Daily%20(notes)/2024-01-01.md>)'
    );
  });

  it('escapes label brackets and backslashes', () => {
    expect(buildDailyNoteMarkdownLink('2024-01-01]\\x', 'Folder')).toBe(
      '[2024-01-01\\]\\\\x](<Folder/2024-01-01%5D%5Cx.md>)'
    );
  });
});
