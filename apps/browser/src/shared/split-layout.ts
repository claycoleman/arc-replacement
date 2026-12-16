export const SPLIT_GAP = 6;

export const MIN_PANE_WIDTH = 240;

export type SplitOrientation = 'columns' | 'rows';

export interface PaneSlot {
  index: number;
  count: number;
  weights?: readonly number[];
  orientation?: SplitOrientation;
}

export interface PaneRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function slotRect(
  bounds: PaneRect,
  { index, count, weights, orientation = 'columns' }: PaneSlot,
  gap = SPLIT_GAP,
): PaneRect {
  if (count < 2) return bounds;
  const horizontal = orientation === 'rows';
  const length = horizontal ? bounds.height : bounds.width;
  const free = Math.max(0, length - gap * (count - 1));
  const shares = weights?.length === count ? weights : Array<number>(count).fill(1 / count);
  const before = (end: number) => shares.slice(0, end).reduce((sum, share) => sum + share, 0);
  const start = Math.round(free * before(index));
  const end = Math.round(free * before(index + 1));
  if (horizontal) return { x: bounds.x, y: bounds.y + start + gap * index, width: bounds.width, height: end - start };
  return { x: bounds.x + start + gap * index, y: bounds.y, width: end - start, height: bounds.height };
}

// Moves the boundary after pane `index` to `x`, keeping the two neighbours' combined share and a minimum width.
export function resizeWeights(
  bounds: PaneRect,
  weights: readonly number[] | undefined,
  count: number,
  index: number,
  x: number,
  gap = SPLIT_GAP,
  orientation: SplitOrientation = 'columns',
): number[] {
  const shares = weights?.length === count ? [...weights] : Array<number>(count).fill(1 / count);
  const horizontal = orientation === 'rows';
  const length = horizontal ? bounds.height : bounds.width;
  const free = Math.max(1, length - gap * (count - 1));
  const start = shares.slice(0, index).reduce((sum, share) => sum + share, 0);
  const pair = shares[index] + shares[index + 1];
  const min = Math.min(MIN_PANE_WIDTH / free, pair / 2);
  const origin = horizontal ? bounds.y : bounds.x;
  const boundary = (x - origin - gap * index - gap / 2) / free;
  shares[index] = Math.min(Math.max(boundary - start, min), pair - min);
  shares[index + 1] = pair - shares[index];
  return shares;
}
