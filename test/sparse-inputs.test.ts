import { expect, test } from "bun:test";
import { applyGameSessionMove, startGameSession } from "../packages/game-session/src";
import { beginnerLightsOut, createLightsOutPuzzle, lightsOutGame } from "../packages/lights-out/src";
import { beginnerMastermind, createMastermindPuzzle, mastermindGame, type MastermindPeg } from "../packages/mastermind/src";
import { beginnerNonogram, createNonogramPuzzle, nonogramGame } from "../packages/nonogram/src";
import { beginnerPegSolitaire, createPegSolitairePuzzle, pegSolitaireGame } from "../packages/peg-solitaire/src";
import { beginnerFifteenPuzzle, slidingPuzzleGame } from "../packages/sliding-puzzle/src";
import { beginnerSokoban, createSokobanPuzzle, sokobanGame } from "../packages/sokoban/src";
import { beginnerSudoku, restoreSudokuState, sudokuGame } from "../packages/sudoku/src";
import { beginnerHanoi, towerOfHanoiGame } from "../packages/tower-of-hanoi/src";

function missing<T>(items: readonly T[], index = 0): T[] {
  const copy = [...items];
  delete copy[index];
  return copy;
}

test("a missing light cannot complete a board or be repaired by a toggle", () => {
  const state = { cells: new Array<boolean>(beginnerLightsOut.initialCells.length) };
  expect(lightsOutGame.getStatus(beginnerLightsOut, state)).toBe("invalid");
  expect(lightsOutGame.applyMove(beginnerLightsOut, state, { type: "toggle", index: 0 })).toBe(state);
  expect(() => createLightsOutPuzzle("missing", 1, 1, new Array<boolean>(1))).toThrow();
});

test("incomplete guesses leave session identity and history unchanged", () => {
  const session = startGameSession(mastermindGame, beginnerMastermind);
  const code = new Array<MastermindPeg>(beginnerMastermind.slots);
  expect(applyGameSessionMove(mastermindGame, beginnerMastermind, session, {
    type: "submit-guess", code,
  })).toBe(session);
  expect(() => createMastermindPuzzle("missing", code)).toThrow();
  expect(() => createMastermindPuzzle("palette", ["red", "blue"], missing(["green", "red", "blue"]))).toThrow();
});

test("Sudoku restoration distinguishes missing entries from intentional blanks", () => {
  const { givens } = beginnerSudoku;
  expect(restoreSudokuState(beginnerSudoku, givens)).toEqual({ cells: givens });
  for (const [index, given] of givens.entries()) {
    if (given !== null) continue;
    const cells = missing(givens, index);
    expect(restoreSudokuState(beginnerSudoku, cells)).toBeNull();
    expect(sudokuGame.getStatus(beginnerSudoku, { cells })).toBe("invalid");
  }
});

test("Nonogram solution and marks must occupy every cell", () => {
  const puzzle = beginnerNonogram;
  const { cells } = nonogramGame.createInitialState(puzzle);
  expect(nonogramGame.getStatus(puzzle, { cells: missing(cells) })).toBe("invalid");
  expect(() => createNonogramPuzzle("missing", puzzle.width, puzzle.height, missing(puzzle.solution))).toThrow();
});

test("missing crates and goals do not count as occupied positions", () => {
  const puzzle = beginnerSokoban;
  const state = sokobanGame.createInitialState(puzzle);
  expect(sokobanGame.getStatus(puzzle, { ...state, crates: missing(state.crates) })).toBe("invalid");
  expect(() => createSokobanPuzzle({ ...puzzle, goals: missing(puzzle.goals) })).toThrow();
});

test("Peg Solitaire requires every peg and hole to have a position", () => {
  const puzzle = beginnerPegSolitaire;
  expect(pegSolitaireGame.getStatus(puzzle, { pegs: missing(puzzle.initialPegs) })).toBe("invalid");
  expect(() => createPegSolitairePuzzle({ ...puzzle, initialPegs: missing(puzzle.initialPegs) })).toThrow();
});

test("a missing Hanoi peg is invalid even when it would be empty", () => {
  const { pegs } = towerOfHanoiGame.createInitialState(beginnerHanoi);
  expect(towerOfHanoiGame.getStatus(beginnerHanoi, { pegs: missing(pegs, 1) })).toBe("invalid");
});

test("a missing tile is distinct from a sliding puzzle blank", () => {
  const { tiles } = slidingPuzzleGame.createInitialState(beginnerFifteenPuzzle);
  expect(slidingPuzzleGame.getStatus(beginnerFifteenPuzzle, { tiles: missing(tiles, tiles.indexOf(null)) })).toBe("invalid");
});
