import moment from 'moment';
import { vi } from 'vitest';

export { moment };

export const Platform = {
  isMobile: false,
  isDesktopApp: true,
  isMacOS: false,
  isWin: false,
  isLinux: true,
  isSafari: false,
  isMobileApp: false,
  isPhone: false,
  isTablet: false,
};

export const Keymap = {
  isModEvent: vi.fn(() => false),
};

export class Notice {
  static messages: string[] = [];
  constructor(public message: string) {
    Notice.messages.push(message);
  }
}

export class Component {
  loaded = false;
  load() {
    this.loaded = true;
  }
  unload() {
    this.loaded = false;
  }
  register() {}
  registerEvent() {}
  registerDomEvent() {}
  addChild<T>(child: T): T {
    return child;
  }
  removeChild<T>(child: T): T {
    return child;
  }
}

export class Plugin extends Component {
  constructor(public app?: any, public manifest?: any) {
    super();
  }
}

export class View extends Component {
  constructor(public leaf?: any) {
    super();
  }
}

export class TextFileView extends View {
  contentEl: HTMLElement = document.createElement('div');
  data = '';
  file: any;
  app: any;
  requestSaveToDisk(data: string) {
    this.data = data;
  }
}

export class MarkdownView extends TextFileView {}

export class MarkdownRenderer extends Component {
  static async render() {}
}

class MenuItemDouble {
  title = '';
  icon = '';
  private clickCallback?: () => void;

  setTitle(title: string) {
    this.title = title;
    return this;
  }

  setIcon(icon: string) {
    this.icon = icon;
    return this;
  }

  onClick(callback: () => void) {
    this.clickCallback = callback;
    return this;
  }

  click() {
    this.clickCallback?.();
  }
}

export class Menu {
  static instances: Menu[] = [];
  items: MenuItemDouble[] = [];
  shownAt: unknown = null;
  sections: string[][] = [];

  constructor() {
    Menu.instances.push(this);
  }

  addItem(callback: (item: MenuItemDouble) => void) {
    const item = new MenuItemDouble();
    callback(item);
    this.items.push(item);
    return this;
  }

  addSeparator() {
    return this;
  }

  addSections(sections: string[]) {
    this.sections.push(sections);
    return this;
  }

  showAtMouseEvent(event: unknown) {
    this.shownAt = event;
    return this;
  }

  showAtPosition() {
    return this;
  }

  static reset() {
    Menu.instances = [];
  }
}

export class Modal {
  contentEl: HTMLElement = document.createElement('div');
  open() {}
  close() {}
}

export class PluginSettingTab {
  containerEl: HTMLElement = document.createElement('div');
  constructor(public app?: any, public plugin?: any) {}
  display() {}
  hide() {}
}

export class Setting {
  settingEl: HTMLElement = document.createElement('div');
  constructor(public containerEl?: HTMLElement) {}
  setName() { return this; }
  setDesc() { return this; }
  addText() { return this; }
  addToggle() { return this; }
  addDropdown() { return this; }
  addButton() { return this; }
  addExtraButton() { return this; }
  addSlider() { return this; }
}

export class DropdownComponent {
  selectEl: HTMLSelectElement = document.createElement('select');
  constructor(public containerEl?: HTMLElement) {}
  addOption() { return this; }
  setValue() { return this; }
  onChange() { return this; }
}

export class ToggleComponent {
  toggleEl: HTMLElement = document.createElement('div');
  constructor(public containerEl?: HTMLElement) {}
  setValue() { return this; }
  onChange() { return this; }
}

export class TextComponent {
  inputEl: HTMLInputElement = document.createElement('input');
  constructor(public containerEl?: HTMLElement) {}
  setValue() { return this; }
  setPlaceholder() { return this; }
  onChange() { return this; }
}

export class AbstractInputSuggest {
  constructor(public app?: any, public inputEl?: any) {}
  open() {}
  close() {}
}

export class EditorSuggest {
  constructor(public app?: any) {}
  open() {}
  close() {}
}

export class TFile {
  path = '';
  stat: any = {};
  name = '';
  basename = '';
  extension = 'md';
}

export class TFolder {
  path = '';
}

export class WorkspaceLeaf {}
export class HoverPopover {}
export class Editor {}
export class Vault {}
export class App {}

export type EditorPosition = { line: number; ch: number };
export type EditorSuggestContext = any;
export type EditorSuggestTriggerInfo = any;
export type Stat = any;
export type ViewStateResult = any;
export type ViewState = any;
export type HoverParent = any;

export function setIcon() {}

export function debounce<T extends (...args: any[]) => any>(fn: T): T {
  return fn;
}

export function getLinkpath(path: string) {
  return path.replace(/\.md$/, '');
}

export function parseLinktext(linktext: string) {
  const [path, subpath = ''] = linktext.split(/#(.*)/s);
  return { path, subpath: subpath ? `#${subpath}` : '' };
}

export function htmlToMarkdown(html: string) {
  return html;
}

export function normalizePath(path: string) {
  return path.replace(/\\/g, '/').replace(/\/+/g, '/');
}

function parseScalar(value: string): any {
  const trimmed = value.trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (trimmed === 'null') return null;
  if (trimmed !== '' && !Number.isNaN(Number(trimmed))) return Number(trimmed);
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

export function parseYaml(yaml: string): Record<string, any> {
  const result: Record<string, any> = {};
  yaml.split(/\r?\n/).forEach((line) => {
    if (!line.trim() || line.trim().startsWith('#')) return;
    const match = line.match(/^([^:]+):\s*(.*)$/);
    if (match) result[match[1].trim()] = parseScalar(match[2]);
  });
  return result;
}

export function stringifyYaml(value: Record<string, any>) {
  return Object.entries(value || {})
    .map(([key, val]) => `${key}: ${typeof val === 'string' ? val : JSON.stringify(val)}`)
    .join('\n');
}
