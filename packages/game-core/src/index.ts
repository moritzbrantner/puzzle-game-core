export type GameStatus = "playing" | "solved" | "invalid";

/**
 * The intentionally small common seam shared by puzzle implementations.
 *
 * Persistence, undo history, rendering, solving, generation and hints are not
 * part of this contract until multiple games prove that they need the same
 * abstraction.
 *
 * `applyMove` must return the input state object unchanged when a move is
 * rejected or produces no observable state change. Generic session/history
 * code relies on that identity convention without duplicating game legality.
 */
export type GameDefinition<Puzzle, State, Move> = Readonly<{
  id: string;
  createInitialState: (puzzle: Puzzle) => State;
  applyMove: (puzzle: Puzzle, state: State, move: Move) => State;
  getStatus: (puzzle: Puzzle, state: State) => GameStatus;
}>;

/** Unlike Array.every, reject missing positions before checking domain values. */
export function everyEntry<T>(items: readonly T[], accepts: (item: T) => boolean): boolean {
  if (!Array.isArray(items)) return false;
  for (let index = 0; index < items.length; index += 1) {
    if (!Object.hasOwn(items, index) || !accepts(items[index])) return false;
  }
  return true;
}
