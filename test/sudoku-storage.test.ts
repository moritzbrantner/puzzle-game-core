import { afterEach, describe, expect, test } from "bun:test";
import { loadSudokuState, saveSudokuState } from "../apps/web/lib/sudokuStorage";
import {
  applySudokuMove,
  beginnerSudoku,
  createInitialSudokuState,
} from "../packages/sudoku/src/index";

const KEY = "sudoku";

function useWindow(value: unknown): void {
  Object.defineProperty(globalThis, "window", { configurable: true, value });
}

function memoryStorage() {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
}

afterEach(() => {
  Reflect.deleteProperty(globalThis, "window");
});

describe("Sudoku browser storage", () => {
  test("restores saved progress and drops corrupt entries", () => {
    const localStorage = memoryStorage();
    useWindow({ localStorage });
    const state = applySudokuMove(beginnerSudoku, createInitialSudokuState(beginnerSudoku), {
      type: "set-cell",
      index: 2,
      value: 4,
    });

    saveSudokuState(KEY, state);
    expect(loadSudokuState(KEY, beginnerSudoku)).toEqual(state);

    localStorage.setItem(KEY, "{");
    expect(loadSudokuState(KEY, beginnerSudoku)).toBeNull();
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  test("stays playable when the browser denies storage access", () => {
    useWindow({
      get localStorage(): never {
        throw new DOMException("Access is denied", "SecurityError");
      },
    });

    expect(loadSudokuState(KEY, beginnerSudoku)).toBeNull();
    expect(() => saveSudokuState(KEY, createInitialSudokuState(beginnerSudoku))).not.toThrow();
  });

  test("stays playable when a write exceeds the quota", () => {
    useWindow({
      localStorage: {
        ...memoryStorage(),
        setItem: () => {
          throw new DOMException("Quota exceeded", "QuotaExceededError");
        },
      },
    });

    expect(() => saveSudokuState(KEY, createInitialSudokuState(beginnerSudoku))).not.toThrow();
  });
});
