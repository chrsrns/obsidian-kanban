import { Keymap, Menu } from 'obsidian';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { bindMarkdownEvents } from 'src/helpers/renderMarkdown';

function createView() {
  const contentEl = document.createElement('div');
  document.body.appendChild(contentEl);
  const app = {
    workspace: {
      openLinkText: vi.fn(),
      handleLinkContextMenu: vi.fn(),
      handleExternalLinkContextMenu: vi.fn(),
      trigger: vi.fn(),
    },
    internalPlugins: {
      getPluginById: vi.fn(() => null),
    },
  };
  const view = {
    contentEl,
    app,
    file: { path: 'board.md' },
    plugin: { getStateManager: vi.fn() },
    emitter: { emit: vi.fn() },
  };

  bindMarkdownEvents(view as any);
  return { view, contentEl, app };
}

function appendExternalLink(contentEl: HTMLElement, href?: string, dataHref?: string) {
  const link = document.createElement('a');
  link.className = 'external-link';
  link.textContent = 'link';
  if (href !== undefined) link.setAttribute('href', href);
  if (dataHref !== undefined) link.setAttribute('data-href', dataHref);
  contentEl.appendChild(link);
  return link;
}

function activate(link: HTMLElement, type: 'click' | 'auxclick', button = 0) {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, button });
  link.dispatchEvent(event);
  return event;
}

function contextMenu(link: HTMLElement) {
  const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
  link.dispatchEvent(event);
  return event;
}

describe('external-link activation validation', () => {
  beforeEach(() => {
    document.body.replaceChildren();
    Menu.instances = [];
    vi.mocked(Keymap.isModEvent).mockReset().mockReturnValue(false);
  });

  it.each(['http://example.com/path', 'https://example.com/path', 'mailto:user@example.com'])(
    'opens allowed scheme %s on click',
    (href) => {
      const { contentEl } = createView();
      const link = appendExternalLink(contentEl, href);
      const event = activate(link, 'click');

      expect(event.defaultPrevented).toBe(true);
      expect(window.open).toHaveBeenCalledTimes(1);
      expect(window.open).toHaveBeenCalledWith(href, '');
    }
  );

  it('normalizes uppercase allowed schemes through URL parsing', () => {
    const { contentEl } = createView();
    const link = appendExternalLink(contentEl, 'HTTPS://EXAMPLE.COM/path');
    activate(link, 'click');

    expect(window.open).toHaveBeenCalledWith('HTTPS://EXAMPLE.COM/path', '');
  });

  it('opens allowed links on auxclick button 1 with modifier target', () => {
    vi.mocked(Keymap.isModEvent).mockReturnValue('tab' as any);
    const { contentEl } = createView();
    const link = appendExternalLink(contentEl, 'https://example.com');
    activate(link, 'auxclick', 1);

    expect(window.open).toHaveBeenCalledWith('https://example.com', 'tab');
  });

  it.each([
    'javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'file:///etc/passwd',
    'obsidian://open?vault=x',
    'not a url',
    'https://example.com/has space',
    '\thttps://example.com',
    'https://example.com/a\tb',
    'https://example.com/a\nb',
  ])('blocks disallowed or invalid candidate %s on click and auxclick', (href) => {
    const { contentEl } = createView();
    const link = appendExternalLink(contentEl, href);

    const clickEvent = activate(link, 'click');
    const auxEvent = activate(link, 'auxclick', 1);

    expect(clickEvent.defaultPrevented).toBe(true);
    expect(auxEvent.defaultPrevented).toBe(true);
    expect(window.open).not.toHaveBeenCalled();
  });

  it('does not open empty activation candidates on click or auxclick', () => {
    const { contentEl } = createView();
    const link = appendExternalLink(contentEl, '');

    const clickEvent = activate(link, 'click');
    const auxEvent = activate(link, 'auxclick', 1);

    expect(clickEvent.defaultPrevented).toBe(true);
    expect(auxEvent.defaultPrevented).toBe(true);
    expect(window.open).not.toHaveBeenCalled();
  });

  it('prevents absent activation candidates without opening them', () => {
    const { contentEl } = createView();
    const link = appendExternalLink(contentEl);

    const clickEvent = activate(link, 'click');
    const auxEvent = activate(link, 'auxclick', 1);

    expect(clickEvent.defaultPrevented).toBe(true);
    expect(auxEvent.defaultPrevented).toBe(true);
    expect(window.open).not.toHaveBeenCalled();
  });

  it('uses data-href before href as activation candidate', () => {
    const { contentEl } = createView();
    const link = appendExternalLink(contentEl, 'https://safe.example', 'javascript:alert(1)');
    activate(link, 'click');

    expect(window.open).not.toHaveBeenCalled();
  });

  it('falls back to href when data-href is empty', () => {
    const { contentEl } = createView();
    const link = appendExternalLink(contentEl, 'https://fallback.example', '');
    activate(link, 'click');

    expect(window.open).toHaveBeenCalledWith('https://fallback.example', '');
  });

  it('delegates context menu exactly once for allowed candidates', () => {
    const { contentEl, app } = createView();
    const link = appendExternalLink(contentEl, 'https://example.com');
    const event = contextMenu(link);

    expect(app.workspace.handleExternalLinkContextMenu).toHaveBeenCalledTimes(1);
    expect(app.workspace.handleExternalLinkContextMenu).toHaveBeenCalledWith(
      expect.any(Menu),
      'https://example.com'
    );
    expect(Menu.instances).toHaveLength(1);
    expect(Menu.instances[0].shownAt).toBe(event);
  });

  it.each(['javascript:alert(1)', 'not a url', 'https://example.com/has space'])(
    'shows exactly one copy action for blocked candidate %s',
    (href) => {
      const { contentEl, app } = createView();
      const link = appendExternalLink(contentEl, href);
      contextMenu(link);

      expect(app.workspace.handleExternalLinkContextMenu).not.toHaveBeenCalled();
      expect(Menu.instances).toHaveLength(1);
      expect(Menu.instances[0].items).toHaveLength(1);
      expect(Menu.instances[0].items[0].title).toBe('Copy link');

      Menu.instances[0].items[0].click();
      expect(navigator.clipboard.writeText).toHaveBeenCalledTimes(1);
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(href);
    }
  );

  it('copies the raw data-href candidate rather than href fallback', () => {
    const { contentEl } = createView();
    const link = appendExternalLink(contentEl, 'https://fallback.example', 'javascript:alert(1)');
    contextMenu(link);

    Menu.instances[0].items[0].click();
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('javascript:alert(1)');
  });

  it('shows no context menu when activation candidate is absent or empty', () => {
    const { contentEl } = createView();
    const absent = appendExternalLink(contentEl);
    contextMenu(absent);
    const empty = appendExternalLink(contentEl, '');
    contextMenu(empty);

    expect(Menu.instances).toHaveLength(0);
  });
});
