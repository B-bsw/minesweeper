"use client";
import { IconBom, IconImoji } from "@/components/icons";
import React, { useState, useEffect } from "react";

const SIZE = 9;
const MINES = 10;

const App = () => {
  const [board, setBoard] = useState([]);
  const [revealed, setRevealed] = useState(Array(SIZE * SIZE).fill(false));
  const [mines, setMines] = useState([]);
  const [isStart, setIsStart] = useState(false);
  const [time, setTime] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  // ✅ สุ่มระเบิดและสร้างบอร์ด
  const initBoard = () => {
    let newMines = [];
    while (newMines.length < MINES) {
      let pos = Math.floor(Math.random() * SIZE * SIZE);
      if (!newMines.includes(pos)) newMines.push(pos);
    }

    let newBoard = Array(SIZE * SIZE).fill(0);
    newMines.forEach((m) => {
      newBoard[m] = "💣";
      getNeighbors(m).forEach((n) => {
        if (newBoard[n] !== "💣") newBoard[n] += 1;
      });
    });

    setMines(newMines);
    setBoard(newBoard);
    setRevealed(Array(SIZE * SIZE).fill(false));
    setGameOver(false);
    setTime(0);
    setIsStart(false);
  };

  // ✅ หาตำแหน่งรอบๆ ช่อง (8 ทิศ)
  const getNeighbors = (index) => {
    const row = Math.floor(index / SIZE);
    const col = index % SIZE;
    let neighbors = [];

    for (let r = -1; r <= 1; r++) {
      for (let c = -1; c <= 1; c++) {
        if (r === 0 && c === 0) continue;
        let nr = row + r;
        let nc = col + c;
        if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) {
          neighbors.push(nr * SIZE + nc);
        }
      }
    }
    return neighbors;
  };

  // ✅ เมื่อคลิก
  const handleClick = (index) => {
    if (gameOver || revealed[index]) return;

    setIsStart(true);

    if (board[index] === "💣") {
      setGameOver(true);
      setRevealed(Array(SIZE * SIZE).fill(true)); // แพ้ เผยหมด
      return;
    }

    // ถ้าเป็น 0 → flood fill
    if (board[index] === 0) {
      floodFill(index);
    } else {
      setRevealed((prev) => {
        const copy = [...prev];
        copy[index] = true;
        return copy;
      });
    }
  };

  const floodFill = (index) => {
    let queue = [index];
    let newRevealed = [...revealed];

    while (queue.length > 0) {
      let current = queue.pop();
      if (newRevealed[current]) continue;
      newRevealed[current] = true;

      if (board[current] === 0) {
        getNeighbors(current).forEach((n) => {
          if (!newRevealed[n] && board[n] !== "💣") {
            queue.push(n);
          }
        });
      }
    }
    setRevealed(newRevealed);
  };

  useEffect(() => {
    if (isStart && !gameOver) {
      const timer = setTimeout(() => {
        setTime((e) => e + 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [time, isStart, gameOver]);

  useEffect(() => {
    initBoard();
  }, []);

  return (
    <div className="flex h-screen w-screen items-center justify-center">
      <div>
        <header className="mb-2 flex justify-between">
          <div className="flex">
            <IconBom />
            {MINES}
          </div>
          <button onClick={initBoard}>
            <IconImoji />
          </button>
          <span>{time}s</span>
        </header>

        <section className="grid grid-cols-9 border">
          {board.map((val, index) => (
            <div
              key={index}
              onClick={() => handleClick(index)}
              className={`flex h-10 w-10 cursor-pointer items-center justify-center border ${revealed[index] ? "bg-gray-200" : "bg-gray-500"}`}
            >
              {revealed[index] && (val === "💣" ? <IconBom /> : val)}
            </div>
          ))}
        </section>
        <div className="flex scale-200 justify-center">
          {gameOver && <p className="mt-2 text-red-500">Game Over!</p>}
        </div>
      </div>
    </div>
  );
};

export default App;
