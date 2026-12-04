import { render } from 'preact/compat';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LaneForm } from 'src/components/Lane/LaneForm';
import { KanbanContext } from 'src/components/context';

const editorDouble = vi.hoisted(() => ({
  onEnter: null as null | ((cm: any, mod: boolean, shift: boolean) => boolean | undefined),
  onSubmit: null as null | ((cm: any) => void),
  cm: null as any,
}));

vi.mock('react-cool-onclickoutside', () => ({
  default: () => ({}),
}));

vi.mock('src/components/Editor/MarkdownEditor', () => ({
  allowNewLine: vi.fn(() => false),
  MarkdownEditor(props: any) {
    if (!editorDouble.onEnter) editorDouble.onEnter = props.onEnter;
    if (!editorDouble.onSubmit) editorDouble.onSubmit = props.onSubmit;
    if (props.editorRef) props.editorRef.current = editorDouble.cm;
    return <div className="editor-double" />;
  },
}));

function makeEditor(title = 'Lane') {
  let doc = title;
  return {
    state: {
      doc: {
        get length() {
          return doc.length;
        },
        toString() {
          return doc;
        },
      },
    },
    dispatch: vi.fn((transaction: any) => {
      const change = transaction.changes;
      doc = doc.slice(0, change.from) + change.insert + doc.slice(change.to);
    }),
  };
}

function renderLaneForm(title = 'Lane') {
  editorDouble.onEnter = null;
  editorDouble.onSubmit = null;
  editorDouble.cm = makeEditor(title);

  const container = document.createElement('div');
  document.body.appendChild(container);
  const boardModifiers = { addLane: vi.fn() };
  const onNewLane = vi.fn();
  const closeLaneForm = vi.fn();
  const context = {
    boardModifiers,
    stateManager: { getSetting: vi.fn(() => 'enter') },
    view: {},
  };

  render(
    <KanbanContext.Provider value={context as any}>
      <LaneForm onNewLane={onNewLane} closeLaneForm={closeLaneForm} />
    </KanbanContext.Provider>,
    container
  );

  return { container, boardModifiers, onNewLane, closeLaneForm };
}

async function toggleComplete(container: HTMLElement) {
  const checkbox = container.querySelector('.checkbox-container') as HTMLElement;
  checkbox.click();
  await new Promise((resolve) => setTimeout(resolve, 0));
  return checkbox;
}

describe('LaneForm completion state', () => {
  beforeEach(() => {
    document.body.replaceChildren();
  });

  afterEach(() => {
    document.body.replaceChildren();
  });

  it('uses toggled completion state through the mount-captured Enter callback', async () => {
    const { container, boardModifiers, onNewLane } = renderLaneForm();
    await toggleComplete(container);

    expect(editorDouble.onEnter).toBeTypeOf('function');
    const result = editorDouble.onEnter(editorDouble.cm, false, false);

    expect(result).toBe(true);
    expect(boardModifiers.addLane).toHaveBeenCalledTimes(1);
    expect(boardModifiers.addLane).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ shouldMarkItemsComplete: true }),
      })
    );
    expect(editorDouble.cm.dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        changes: expect.objectContaining({ insert: '' }),
      })
    );
    expect(onNewLane).toHaveBeenCalledTimes(1);
  });

  it('uses toggled completion state through the mount-captured mobile submit callback', async () => {
    const { container, boardModifiers } = renderLaneForm();
    await toggleComplete(container);

    editorDouble.onSubmit(editorDouble.cm);

    expect(boardModifiers.addLane).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ shouldMarkItemsComplete: true }),
      })
    );
  });

  it('uses current completion state through the desktop add button and resets the checkbox', async () => {
    const { container, boardModifiers } = renderLaneForm();
    const checkbox = await toggleComplete(container);
    const addButton = container.querySelector(
      '.kanban-plugin__lane-action-add'
    ) as HTMLButtonElement;

    addButton.click();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(boardModifiers.addLane).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ shouldMarkItemsComplete: true }),
      })
    );
    expect(checkbox.classList.contains('is-enabled')).toBe(false);
  });
});
