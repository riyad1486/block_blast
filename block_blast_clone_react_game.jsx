export default function BlockBlastClone() {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6">
      <h1 className="text-4xl font-bold mb-4">Block Blast Clone</h1>
      <p className="text-slate-300 mb-6 text-center max-w-xl">
        Drag and place blocks on the board to clear rows and columns.
      </p>

      <GameBoard />
    </div>
  )
}

import React, { useEffect, useMemo, useState } from "react";

const BOARD_SIZE = 8;

const SHAPES = [
  [[1]],
  [[1, 1]],
  [[1], [1]],
  [[1, 1, 1]],
  [[1], [1], [1]],
  [
    [1, 1],
    [1, 1],
  ],
  [
    [1, 1, 1],
    [0, 1, 0],
  ],
  [
    [1, 0],
    [1, 0],
    [1, 1],
  ],
];

function randomShape() {
  return SHAPES[Math.floor(Math.random() * SHAPES.length)];
}

function GameBoard() {
  const emptyBoard = useMemo(
    () => Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(0)),
    []
  );

  const [board, setBoard] = useState(emptyBoard);
  const [score, setScore] = useState(0);
  const [selectedShape, setSelectedShape] = useState(null);
  const [shapeOptions, setShapeOptions] = useState([
    randomShape(),
    randomShape(),
    randomShape(),
  ]);

  const canPlace = (shape, row, col) => {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          const newRow = row + r;
          const newCol = col + c;

          if (
            newRow >= BOARD_SIZE ||
            newCol >= BOARD_SIZE ||
            board[newRow][newCol]
          ) {
            return false;
          }
        }
      }
    }
    return true;
  };

  const clearLines = (newBoard) => {
    let cleared = 0;

    for (let r = 0; r < BOARD_SIZE; r++) {
      if (newBoard[r].every((cell) => cell === 1)) {
        for (let c = 0; c < BOARD_SIZE; c++) {
          newBoard[r][c] = 0;
        }
        cleared++;
      }
    }

    for (let c = 0; c < BOARD_SIZE; c++) {
      let full = true;
      for (let r = 0; r < BOARD_SIZE; r++) {
        if (!newBoard[r][c]) {
          full = false;
          break;
        }
      }

      if (full) {
        for (let r = 0; r < BOARD_SIZE; r++) {
          newBoard[r][c] = 0;
        }
        cleared++;
      }
    }

    return cleared;
  };

  const placeShape = (row, col) => {
    if (!selectedShape) return;

    if (!canPlace(selectedShape.shape, row, col)) return;

    const newBoard = board.map((r) => [...r]);

    selectedShape.shape.forEach((shapeRow, r) => {
      shapeRow.forEach((cell, c) => {
        if (cell) {
          newBoard[row + r][col + c] = 1;
        }
      });
    });

    const cleared = clearLines(newBoard);

    setScore((prev) => prev + 10 + cleared * 50);
    setBoard(newBoard);

    const updatedShapes = [...shapeOptions];
    updatedShapes[selectedShape.index] = null;

    if (updatedShapes.every((s) => s === null)) {
      setShapeOptions([randomShape(), randomShape(), randomShape()]);
    } else {
      setShapeOptions(updatedShapes);
    }

    setSelectedShape(null);
  };

  useEffect(() => {
    const hasMove = shapeOptions.some((shape) => {
      if (!shape) return false;

      for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
          if (canPlace(shape, r, c)) return true;
        }
      }

      return false;
    });

    if (!hasMove) {
      setTimeout(() => {
        alert(`Game Over! Your Score: ${score}`);
        setBoard(emptyBoard);
        setScore(0);
        setShapeOptions([randomShape(), randomShape(), randomShape()]);
      }, 100);
    }
  }, [board, shapeOptions]);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="text-2xl font-bold bg-slate-800 px-6 py-3 rounded-2xl shadow-lg">
        Score: {score}
      </div>

      <div className="grid grid-cols-8 gap-1 bg-slate-800 p-3 rounded-2xl shadow-2xl">
        {board.map((row, r) =>
          row.map((cell, c) => (
            <div
              key={`${r}-${c}`}
              onClick={() => placeShape(r, c)}
              className={`w-10 h-10 rounded-lg cursor-pointer transition-all duration-150 ${
                cell
                  ? "bg-cyan-400 shadow-inner"
                  : "bg-slate-700 hover:bg-slate-600"
              }`}
            />
          ))
        )}
      </div>

      <div className="flex gap-4 flex-wrap justify-center">
        {shapeOptions.map((shape, index) => (
          <button
            key={index}
            disabled={!shape}
            onClick={() =>
              setSelectedShape(shape ? { shape, index } : null)
            }
            className={`p-3 rounded-2xl border-2 transition-all ${
              selectedShape?.index === index
                ? "border-cyan-400 bg-slate-700 scale-105"
                : "border-slate-700 bg-slate-800"
            } ${!shape ? "opacity-30" : "hover:scale-105"}`}
          >
            {shape ? <ShapePreview shape={shape} /> : <div className="w-16 h-16" />}
          </button>
        ))}
      </div>

      <div className="text-slate-400 text-center max-w-md text-sm leading-relaxed">
        Select a block shape and click on the board to place it. Fill complete rows or columns to clear them and earn bonus points.
      </div>
    </div>
  );
}

function ShapePreview({ shape }) {
  return (
    <div className="flex flex-col gap-1">
      {shape.map((row, r) => (
        <div key={r} className="flex gap-1">
          {row.map((cell, c) => (
            <div
              key={c}
              className={`w-4 h-4 rounded-sm ${
                cell ? "bg-cyan-400" : "bg-transparent"
              }`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
