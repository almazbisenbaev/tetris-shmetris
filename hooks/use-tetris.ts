"use client";

import { useState, useCallback, useEffect, useRef } from "react";

export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;

export type CellColor = string | null;
export type Board = CellColor[][];

export interface Position {
  x: number;
  y: number;
}

export interface LineClearEffect {
  rows: number[];
  rowColors: (string | null)[][];
  time: number;
}

const TETROMINOS: Record<string, { shape: number[][]; color: string }> = {
  I: {
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    color: "#00e5ff",
  },
  O: {
    shape: [
      [1, 1],
      [1, 1],
    ],
    color: "#ffd700",
  },
  T: {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: "#ff2d95",
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
    color: "#39ff14",
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
    color: "#ff3131",
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: "#4169ff",
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: "#ff6b00",
  },
};

const PIECE_TYPES = ["I", "O", "T", "S", "Z", "J", "L"];

function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_HEIGHT }, () =>
    Array(BOARD_WIDTH).fill(null)
  );
}

function randomBag(): string[] {
  const bag = [...PIECE_TYPES];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

let pieceBag: string[] = [];

function nextFromBag() {
  if (pieceBag.length === 0) pieceBag = randomBag();
  const type = pieceBag.pop()!;
  return { type, ...TETROMINOS[type] };
}

function rotateMatrix(matrix: number[][]): number[][] {
  const N = matrix.length;
  const result = Array.from({ length: N }, () => Array(N).fill(0));
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      result[x][N - 1 - y] = matrix[y][x];
    }
  }
  return result;
}

function isValidPosition(
  board: Board,
  shape: number[][],
  pos: Position
): boolean {
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (shape[y][x]) {
        const newX = pos.x + x;
        const newY = pos.y + y;
        if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) return false;
        if (newY >= 0 && board[newY][newX]) return false;
      }
    }
  }
  return true;
}

function getGhostPosition(
  board: Board,
  shape: number[][],
  pos: Position
): Position {
  let ghostY = pos.y;
  while (isValidPosition(board, shape, { x: pos.x, y: ghostY + 1 })) {
    ghostY++;
  }
  return { x: pos.x, y: ghostY };
}

export function useTetris() {
  const [board, setBoard] = useState<Board>(createEmptyBoard);
  const [currentPiece, setCurrentPiece] = useState(() => nextFromBag());
  const [position, setPosition] = useState<Position>({
    x: Math.floor(BOARD_WIDTH / 2) - 1,
    y: -1,
  });
  const [nextPiece, setNextPiece] = useState(() => nextFromBag());
  const [score, setScore] = useState(0);
  const [lines, setLines] = useState(0);
  const [level, setLevel] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [lineClearEffect, setLineClearEffect] = useState<LineClearEffect | null>(null);
  const [combo, setCombo] = useState(0);

  const gameLoopRef = useRef<ReturnType<typeof setTimeout>>();

  const getDropSpeed = useCallback(() => {
    return Math.max(80, 600 - (level - 1) * 55);
  }, [level]);

  const lockPiece = useCallback(() => {
    setBoard((prevBoard) => {
      const newBoard = prevBoard.map((row) => [...row]);

      for (let y = 0; y < currentPiece.shape.length; y++) {
        for (let x = 0; x < currentPiece.shape[y].length; x++) {
          if (currentPiece.shape[y][x]) {
            const boardY = position.y + y;
            const boardX = position.x + x;
            if (
              boardY >= 0 &&
              boardY < BOARD_HEIGHT &&
              boardX >= 0 &&
              boardX < BOARD_WIDTH
            ) {
              newBoard[boardY][boardX] = currentPiece.color;
            }
          }
        }
      }

      const completedRows: number[] = [];
      for (let y = 0; y < BOARD_HEIGHT; y++) {
        if (newBoard[y].every((cell) => cell !== null)) {
          completedRows.push(y);
        }
      }

      if (completedRows.length > 0) {
        // Capture each row's colors before clearing for the explosion effect
        const rowColors = completedRows.map((row) =>
          newBoard[row].map((c) => c)
        );

        setLineClearEffect({ rows: completedRows, rowColors, time: Date.now() });

        // Remove rows immediately so explosion is instant
        for (const row of completedRows.sort((a, c) => c - a)) {
          newBoard.splice(row, 1);
          newBoard.unshift(Array(BOARD_WIDTH).fill(null));
        }

        // Clear the effect reference after a delay (for cleanup)
        setTimeout(() => {
          setLineClearEffect(null);
        }, 1200);

        const linePoints = [0, 100, 300, 500, 800];
        const points = linePoints[completedRows.length] || 0;
        setScore((s) => s + points * level);
        setLines((l) => {
          const newLines = l + completedRows.length;
          setLevel(Math.floor(newLines / 10) + 1);
          return newLines;
        });
        setCombo((c) => c + 1);
      } else {
        setCombo(0);
      }

      return newBoard;
    });

    const next = nextPiece;
    const startX =
      Math.floor(BOARD_WIDTH / 2) - Math.floor(next.shape[0].length / 2);
    const startY = -1;

    setBoard((prevBoard) => {
      if (!isValidPosition(prevBoard, next.shape, { x: startX, y: startY })) {
        setGameOver(true);
        setIsPlaying(false);
      }
      return prevBoard;
    });

    setCurrentPiece(next);
    setNextPiece(nextFromBag());
    setPosition({ x: startX, y: startY });
  }, [currentPiece, position, nextPiece, level]);

  const moveDown = useCallback(() => {
    if (gameOver || isPaused || !isPlaying) return;
    const newPos = { x: position.x, y: position.y + 1 };
    if (isValidPosition(board, currentPiece.shape, newPos)) {
      setPosition(newPos);
    } else {
      lockPiece();
    }
  }, [board, currentPiece, position, gameOver, isPaused, isPlaying, lockPiece]);

  const moveLeft = useCallback(() => {
    if (gameOver || isPaused || !isPlaying) return;
    const newPos = { x: position.x - 1, y: position.y };
    if (isValidPosition(board, currentPiece.shape, newPos)) {
      setPosition(newPos);
    }
  }, [board, currentPiece, position, gameOver, isPaused, isPlaying]);

  const moveRight = useCallback(() => {
    if (gameOver || isPaused || !isPlaying) return;
    const newPos = { x: position.x + 1, y: position.y };
    if (isValidPosition(board, currentPiece.shape, newPos)) {
      setPosition(newPos);
    }
  }, [board, currentPiece, position, gameOver, isPaused, isPlaying]);

  const rotate = useCallback(() => {
    if (gameOver || isPaused || !isPlaying) return;
    const rotated = rotateMatrix(currentPiece.shape);
    if (isValidPosition(board, rotated, position)) {
      setCurrentPiece((p) => ({ ...p, shape: rotated }));
      return;
    }
    const kicks = [-1, 1, -2, 2];
    for (const kick of kicks) {
      const kickPos = { x: position.x + kick, y: position.y };
      if (isValidPosition(board, rotated, kickPos)) {
        setCurrentPiece((p) => ({ ...p, shape: rotated }));
        setPosition(kickPos);
        return;
      }
    }
  }, [board, currentPiece, position, gameOver, isPaused, isPlaying]);

  const togglePause = useCallback(() => {
    if (!isPlaying || gameOver) return;
    setIsPaused((p) => !p);
  }, [isPlaying, gameOver]);

  const startGame = useCallback(() => {
    pieceBag = [];
    const piece = nextFromBag();
    const next = nextFromBag();
    setBoard(createEmptyBoard());
    setCurrentPiece(piece);
    setNextPiece(next);
    setPosition({
      x: Math.floor(BOARD_WIDTH / 2) - Math.floor(piece.shape[0].length / 2),
      y: -1,
    });
    setScore(0);
    setLines(0);
    setLevel(1);
    setGameOver(false);
    setIsPaused(false);
    setIsPlaying(true);
    setCombo(0);
  }, []);

  // Game loop
  useEffect(() => {
    if (!isPlaying || isPaused || gameOver) return;
    gameLoopRef.current = setTimeout(moveDown, getDropSpeed());
    return () => {
      if (gameLoopRef.current) clearTimeout(gameLoopRef.current);
    };
  }, [isPlaying, isPaused, gameOver, moveDown, getDropSpeed]);

  // DAS / ARR keyboard system using refs for latest actions
  const actionsRef = useRef({ moveLeft, moveRight, moveDown, rotate, togglePause });
  actionsRef.current = { moveLeft, moveRight, moveDown, rotate, togglePause };

  useEffect(() => {
    const keysDown = new Set<string>();
    const dasTimers = new Map<string, ReturnType<typeof setTimeout>>();
    const arrTimers = new Map<string, ReturnType<typeof setInterval>>();
    const DAS = 100;
    const ARR = 25;

    const repeatableKeys: Record<string, keyof typeof actionsRef.current> = {
      ArrowLeft: "moveLeft",
      ArrowRight: "moveRight",
      ArrowDown: "moveDown",
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key;
      if (key in repeatableKeys) {
        e.preventDefault();
        if (!keysDown.has(key)) {
          keysDown.add(key);
          const action = repeatableKeys[key];
          actionsRef.current[action]();
          const dasTimer = setTimeout(() => {
            const arrTimer = setInterval(() => {
              actionsRef.current[action]();
            }, ARR);
            arrTimers.set(key, arrTimer);
          }, DAS);
          dasTimers.set(key, dasTimer);
        }
        return;
      }
      if (e.repeat) return;
      switch (key) {
        case "ArrowUp":
          e.preventDefault();
          actionsRef.current.rotate();
          break;
        case "Escape":
        case "p":
        case "P":
          e.preventDefault();
          actionsRef.current.togglePause();
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key;
      keysDown.delete(key);
      const d = dasTimers.get(key);
      if (d) clearTimeout(d);
      const a = arrTimers.get(key);
      if (a) clearInterval(a);
      dasTimers.delete(key);
      arrTimers.delete(key);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      for (const t of dasTimers.values()) clearTimeout(t);
      for (const t of arrTimers.values()) clearInterval(t);
    };
  }, []);

  const ghostPosition = getGhostPosition(board, currentPiece.shape, position);

  return {
    board,
    currentPiece,
    position,
    ghostPosition,
    nextPiece,
    score,
    lines,
    level,
    gameOver,
    isPaused,
    isPlaying,
    lineClearEffect,
    combo,
    startGame,
    togglePause,
    moveLeft,
    moveRight,
    moveDown,
    rotate,
  };
}
