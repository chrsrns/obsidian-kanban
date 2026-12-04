import { generateInstanceId } from 'src/components/helpers';
import { Board, DataTypes } from 'src/components/types';
import { Nestable } from 'src/dnd/types';

const instanceIdCharset = /^[A-Za-z0-9]+$/;

function collectEntityIds(entity: Nestable, output: Set<string>) {
  if (entity.id) output.add(entity.id);
  entity.children?.forEach((child) => collectEntityIds(child, output));
}

export function collectBoardEntityIds(board: Board): Set<string> {
  const ids = new Set<string>();
  board.children?.forEach((lane) => collectEntityIds(lane, ids));
  board.data?.archive?.forEach((item) => collectEntityIds(item, ids));
  return ids;
}

function mintCollisionSafeInstanceId(usedIds: Set<string>, len: number = 9): string {
  for (let attempt = 0; attempt < 16; attempt++) {
    const candidate = generateInstanceId(len);
    if (candidate.length === len && instanceIdCharset.test(candidate) && !usedIds.has(candidate)) {
      usedIds.add(candidate);
      return candidate;
    }
  }

  let counter = 1;
  let fallback = `0-${counter}`;
  while (usedIds.has(fallback)) {
    counter += 1;
    fallback = `0-${counter}`;
  }

  usedIds.add(fallback);
  return fallback;
}

export function cloneEntityWithFreshIdentity<T extends Nestable>(
  entity: T,
  usedIds: Set<string>
): T {
  const data = { ...entity.data };
  if (entity.type === DataTypes.Item) {
    delete data.blockId;
  }

  return {
    ...entity,
    id: mintCollisionSafeInstanceId(usedIds),
    data,
    children: (entity.children || []).map((child) => cloneEntityWithFreshIdentity(child, usedIds)),
  };
}
