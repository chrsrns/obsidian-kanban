import { DataTypes } from 'src/components/types';
import { getBoardModifiers } from 'src/helpers/boardModifiers';
import { afterEach, describe, expect, it, vi } from 'vitest';

function makeItem(id: string, children: any[] = [], blockId?: string): any {
  return {
    id,
    type: DataTypes.Item,
    accepts: [DataTypes.Item],
    children,
    data: {
      checked: false,
      checkChar: ' ',
      title: id,
      titleRaw: id,
      titleSearch: id,
      titleSearchRaw: id,
      metadata: {},
      ...(blockId ? { blockId } : {}),
    },
  };
}

function makeLane(id: string, children: any[]): any {
  return {
    id,
    type: DataTypes.Lane,
    accepts: [DataTypes.Item],
    children,
    data: { title: id },
  };
}

function makeHarness(board: any) {
  const viewState = { 'list-collapse': board.data.settings['list-collapse'] };
  const view = {
    getViewState: vi.fn((key: string) => viewState[key]),
    setViewState: vi.fn((key: string, _value: unknown, op: (state: boolean[]) => boolean[]) => {
      viewState[key] = op(viewState[key]);
    }),
  };
  const stateManager = {
    state: board,
    setState: vi.fn((updater: (state: any) => any) => {
      stateManager.state = updater(stateManager.state);
    }),
    setError: vi.fn(),
  };

  return {
    stateManager,
    view,
    viewState,
    modifiers: getBoardModifiers(view as any, stateManager as any),
    getBoard: () => stateManager.state,
  };
}

function collectIds(entity: any, output: string[] = []) {
  output.push(entity.id);
  entity.children?.forEach((child: any) => collectIds(child, output));
  return output;
}

describe('duplicateEntity identity regeneration', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('deep-regenerates lane item ids and clears copied blockIds', () => {
    const nested = makeItem('nested-id', [], 'nested-block');
    const child = makeItem('child-id', [nested], 'child-block');
    const lane = makeLane('lane-id', [child]);
    const archived = makeItem('archived-id', [], 'archived-block');
    const board = {
      id: 'board-id',
      type: DataTypes.Board,
      accepts: [],
      children: [lane],
      data: {
        archive: [archived],
        settings: { 'list-collapse': [false] },
      },
    };
    const { modifiers, getBoard, viewState } = makeHarness(board);

    modifiers.duplicateEntity([0]);

    const next = getBoard();
    expect(next.children).toHaveLength(2);
    const source = next.children.find((candidate: any) => candidate.id === 'lane-id');
    const duplicate = next.children.find((candidate: any) => candidate.id !== 'lane-id');

    expect(source).toBeTruthy();
    expect(duplicate).toBeTruthy();
    expect(duplicate.id).not.toBe('lane-id');
    expect(collectIds(source)).toEqual(['lane-id', 'child-id', 'nested-id']);

    const duplicatedIds = collectIds(duplicate);
    expect(duplicatedIds).toHaveLength(3);
    expect(new Set(duplicatedIds).size).toBe(3);
    expect(duplicatedIds).not.toContain('child-id');
    expect(duplicatedIds).not.toContain('nested-id');
    expect(duplicatedIds).not.toContain('archived-id');
    expect(duplicate.children[0].data.blockId).toBeUndefined();
    expect(duplicate.children[0].children[0].data.blockId).toBeUndefined();
    expect(duplicate.children[0].data.title).toBe('child-id');
    expect(duplicate.data.title).toBe('lane-id');
    expect(viewState['list-collapse']).toEqual([false, false]);
  });

  it('deep-regenerates duplicated root item identity and clears its blockId', () => {
    const nested = makeItem('nested-id', [], 'nested-block');
    const item = makeItem('item-id', [nested], 'item-block');
    const lane = makeLane('lane-id', [item]);
    const board = {
      id: 'board-id',
      type: DataTypes.Board,
      accepts: [],
      children: [lane],
      data: { archive: [], settings: { 'list-collapse': [false] } },
    };
    const { modifiers, getBoard } = makeHarness(board);

    modifiers.duplicateEntity([0, 0]);

    const items = getBoard().children[0].children;
    expect(items).toHaveLength(2);
    const duplicate = items.find((candidate: any) => candidate.id !== 'item-id');
    expect(duplicate).toBeTruthy();
    expect(duplicate.id).not.toBe('item-id');
    expect(duplicate.children[0].id).not.toBe('nested-id');
    expect(duplicate.data.blockId).toBeUndefined();
    expect(duplicate.children[0].data.blockId).toBeUndefined();
  });

  it('retries malformed and colliding random candidates before accepting a valid unique id', () => {
    const randomValues = [0, 0.5, 0.1, 0.123456789];
    let index = 0;
    vi.spyOn(Math, 'random').mockImplementation(() => randomValues[index++ % randomValues.length]);
    const child = makeItem('3llllllll');
    const lane = makeLane('lane-id', [child]);
    const board = {
      id: 'board-id',
      type: DataTypes.Board,
      accepts: [],
      children: [lane],
      data: { archive: [], settings: { 'list-collapse': [false] } },
    };
    const { modifiers, getBoard } = makeHarness(board);

    modifiers.duplicateEntity([0]);

    const duplicate = getBoard().children.find((candidate: any) => candidate.id !== 'lane-id');
    expect(duplicate.id).toBe('4fzzzxjyl');
    expect(duplicate.id).toHaveLength(9);
    expect(duplicate.id).toMatch(/^[A-Za-z0-9]+$/);
  });

  it('terminates under zero randomness with deterministic nonempty collision-free fallback ids', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const nested = makeItem('nested-id');
    const child = makeItem('child-id', [nested]);
    const lane = makeLane('lane-id', [child]);
    const archived = makeItem('0-1');
    const board = {
      id: 'board-id',
      type: DataTypes.Board,
      accepts: [],
      children: [lane],
      data: { archive: [archived], settings: { 'list-collapse': [false] } },
    };
    const { modifiers, getBoard } = makeHarness(board);

    expect(() => modifiers.duplicateEntity([0])).not.toThrow();

    const duplicate = getBoard().children.find((candidate: any) => candidate.id !== 'lane-id');
    const ids = collectIds(duplicate);
    expect(ids).toEqual(['0-2', '0-3', '0-4']);
    ids.forEach((id) => {
      expect(id).toMatch(/^[A-Za-z0-9-]+$/);
      expect(id.length).toBeGreaterThan(0);
    });
    expect(new Set([...ids, '0-1']).size).toBe(4);
  });
});
