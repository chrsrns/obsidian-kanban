import { describe, expect, it } from 'vitest';

import { DateAndTime } from 'src/components/Item/DateAndTime';
import { ItemContent } from 'src/components/Item/ItemContent';
import { MetadataValue } from 'src/components/Item/MetadataTable';
import { LaneForm } from 'src/components/Lane/LaneForm';
import { MarkdownRenderer } from 'src/components/MarkdownRenderer/MarkdownRenderer';
import { buildLinkToDailyNote } from 'src/helpers';
import { getBoardModifiers } from 'src/helpers/boardModifiers';
import { normalizeColorValue } from 'src/helpers/colors';
import { buildDailyNoteMarkdownLink } from 'src/helpers/dailyNoteLink';
import { cloneEntityWithFreshIdentity } from 'src/helpers/entityIdentity';
import { escapeHtml } from 'src/helpers/htmlEscape';
import { bindMarkdownEvents } from 'src/helpers/renderMarkdown';
import { preprocessTitle } from 'src/parsers/helpers/hydrateBoard';
import { renderDateSettings } from 'src/settings/DateColorSettings';
import { colorToRgbaString, renderTagSettings } from 'src/settings/TagColorSettings';
import { parseFragment } from 'src/parsers/parseMarkdown';

describe('test harness', () => {

  it('provides bare Obsidian DOM factory globals used by regression modules', () => {
    const div = (globalThis as any).createDiv('x-class');
    const span = (globalThis as any).createSpan({ cls: 'y-class' });
    const anchor = (globalThis as any).createEl('a', { cls: 'z-class' });

    expect(div).toBeInstanceOf(HTMLDivElement);
    expect(div.className).toBe('x-class');
    expect(span).toBeInstanceOf(HTMLSpanElement);
    expect(span.className).toBe('y-class');
    expect(anchor).toBeInstanceOf(HTMLAnchorElement);
    expect(anchor.className).toBe('z-class');
  });

  it('loads regression-target modules', () => {
    expect(typeof parseFragment).toBe('function');
    expect(typeof preprocessTitle).toBe('function');
    expect(typeof bindMarkdownEvents).toBe('function');
    expect(typeof getBoardModifiers).toBe('function');
    expect(typeof LaneForm).toBe('function');
    expect(typeof normalizeColorValue).toBe('function');
    expect(typeof buildDailyNoteMarkdownLink).toBe('function');
    expect(typeof buildLinkToDailyNote).toBe('function');
    expect(typeof escapeHtml).toBe('function');
    expect(typeof cloneEntityWithFreshIdentity).toBe('function');
    expect(typeof DateAndTime).toBe('function');
    expect(typeof ItemContent).not.toBe('undefined');
    expect(typeof MetadataValue).toBe('function');
    expect(typeof MarkdownRenderer).not.toBe('undefined');
    expect(typeof renderTagSettings).toBe('function');
    expect(typeof colorToRgbaString).toBe('function');
    expect(typeof renderDateSettings).toBe('function');
  });
});
