import { moment } from 'obsidian';
import { describe, expect, it } from 'vitest';

import { preprocessTitle } from 'src/parsers/helpers/hydrateBoard';

import { createMockStateManager } from './helpers/stateManager';

function preprocess(input: string, settings: Record<string, any> = {}) {
  const { stateManager } = createMockStateManager({ settings });
  return preprocessTitle(stateManager as any, input);
}

describe('preprocessTitle generated HTML', () => {
  it('escapes quote-bearing link destinations while preserving the anchor', () => {
    const output = preprocess('card @[[2024-01-01"x]]');

    expect(output).toContain('href="2024-01-01&quot;x"');
    expect(output).toContain('data-href="2024-01-01&quot;x"');
    expect(output).toContain('internal-link');
    expect(output).not.toContain('href="2024-01-01"x"');
  });

  it('escapes formatted display text', () => {
    const output = preprocess('card @{2024-01-01}', {
      'date-display-format': '[<img>] YYYY',
    });

    expect(output).toContain('&lt;img&gt; 2024');
    expect(output).not.toContain('<img>');
  });

  it('omits invalid colors and does not mark a background present', () => {
    const today = moment().format('YYYY-MM-DD');
    const output = preprocess(`card @{${today}}`, {
      'date-colors': [{ isToday: true, color: 'red', backgroundColor: 'var(--x)' }],
    });

    expect(output).not.toContain('var(--x)');
    expect(output).not.toContain('--date-color');
    expect(output).not.toContain('--date-background-color');
    expect(output).not.toContain('has-background');
  });

  it('omits style-injection payloads rejected by the color oracle', () => {
    const today = moment().format('YYYY-MM-DD');
    const output = preprocess(`card @{${today}}`, {
      'date-colors': [
        {
          isToday: true,
          color: 'rgb(1,2,3);position:fixed',
          backgroundColor: 'red;z-index:9999',
        },
      ],
    });

    expect(output).not.toContain('position:fixed');
    expect(output).not.toContain('z-index');
    expect(output).not.toContain('--date-color');
    expect(output).not.toContain('--date-background-color');
  });

  it('serializes valid colors deterministically', () => {
    const today = moment().format('YYYY-MM-DD');
    const output = preprocess(`card @{${today}}`, {
      'date-colors': [
        {
          isToday: true,
          color: 'rgb(10.5,20.5,30.5)',
          backgroundColor: '#fff',
        },
      ],
    });

    expect(output).toContain('--date-color: rgba(11, 21, 31, 1)');
    expect(output).toContain('--date-background-color: rgba(255, 255, 255, 1)');
    expect(output).toContain('has-background');
  });


  it('consumes angle-wrapped daily-note destinations containing parentheses', () => {
    const output = preprocess('card @[2024-01-01](<Daily%20(notes)/2024-01-01.md>)');

    expect(output).toContain('internal-link');
    expect(output).not.toContain('/2024-01-01.md&gt;)');
    expect(output).not.toContain('/2024-01-01.md>)');
  });

  it('keeps valid internal date links clickable', () => {
    const output = preprocess('card @[[2024-01-01]]');

    expect(output).toContain('<a class="kanban-plugin__preview-date internal-link"');
    expect(output).toContain('href="2024-01-01"');
  });
});
