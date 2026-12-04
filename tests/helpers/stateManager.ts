import { vi } from 'vitest';

export function createMockFile(path: string, stat: Record<string, any> = {}) {
  return {
    path,
    stat: {
      ctime: 0,
      mtime: 0,
      size: 0,
      ...stat,
    },
    name: path.split('/').pop(),
    basename: path.split('/').pop()?.replace(/\.md$/, ''),
    extension: path.split('.').pop(),
  };
}

export function createMockStateManager(options: Record<string, any> = {}) {
  const settings = {
    'date-trigger': '@',
    'time-trigger': '@@',
    'date-format': 'YYYY-MM-DD',
    'date-display-format': 'YYYY-MM-DD',
    'time-format': 'HH:mm',
    'metadata-keys': [],
    'move-tags': false,
    'move-dates': false,
    'inline-metadata-position': 'body',
    'move-task-metadata': false,
    'new-line-trigger': 'enter',
    ...options.settings,
  };
  const files: Record<string, any> = options.files || {};
  const file = options.file || createMockFile('board.md');
  const app = {
    metadataCache: {
      getFirstLinkpathDest: vi.fn((linkpath: string) => files[linkpath] || null),
      getFileCache: vi.fn(() => null),
    },
    plugins: { enabledPlugins: new Set<string>(), plugins: {} },
    vault: { getConfig: vi.fn(() => false), config: {} },
    workspace: {},
    fileManager: {},
    ...options.app,
  };

  const stateManager = {
    app,
    file,
    state: options.state,
    getSetting: vi.fn((key: string) => settings[key]),
    getGlobalSetting: vi.fn((key: string) => settings[key]),
    compileSettings: vi.fn(),
    setError: vi.fn(),
    updateItemContent: vi.fn(),
    getNewItem: vi.fn(),
    ...options.stateManager,
  };

  return { stateManager, settings, files, file, app };
}
