import { describe, expect, it } from 'vitest';

import { LaneForm } from 'src/components/Lane/LaneForm';
import { getBoardModifiers } from 'src/helpers/boardModifiers';
import { bindMarkdownEvents } from 'src/helpers/renderMarkdown';
import { preprocessTitle } from 'src/parsers/helpers/hydrateBoard';
import { parseFragment } from 'src/parsers/parseMarkdown';

describe('test harness', () => {
  it('loads regression-target modules', () => {
    expect(typeof parseFragment).toBe('function');
    expect(typeof preprocessTitle).toBe('function');
    expect(typeof bindMarkdownEvents).toBe('function');
    expect(typeof getBoardModifiers).toBe('function');
    expect(typeof LaneForm).toBe('function');
  });
});
