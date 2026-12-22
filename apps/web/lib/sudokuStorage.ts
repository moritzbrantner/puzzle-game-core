import {
  restoreSudokuState,
  type SudokuPuzzle,
  type SudokuState,
} from "@puzzle-game-core/sudoku";

/**
 * Saved progress is optional. Browsers may deny storage access or reject writes
 * (blocked site data, full quota), and the game must stay playable when they do.
 */
function withStorage<T>(use: (storage: Storage) => T): T | null {
  try {
    return use(window.localStorage);
  } catch {
    return null;
  }
}

export function loadSudokuState(storageKey: string, puzzle: SudokuPuzzle): SudokuState | null {
  return withStorage((storage) => {
    const raw = storage.getItem(storageKey);
    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw) as { cells?: unknown };
      return restoreSudokuState(puzzle, parsed.cells);
    } catch {
      storage.removeItem(storageKey);
      return null;
    }
  });
}

export function saveSudokuState(storageKey: string, state: SudokuState): void {
  withStorage((storage) => storage.setItem(storageKey, JSON.stringify({ cells: state.cells })));
}
