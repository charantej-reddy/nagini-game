import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Point, Direction } from '../types';

const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Direction = 'UP';
const GAME_SPEED = 150;

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
}

export default function SnakeGame({ onScoreChange }: SnakeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [score, setScore] = useState(0);
  const lastUpdate = useRef<number>(0);
  const requestRef = useRef<number>(0);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setIsGameOver(false);
    setIsPaused(true);
    setFood(generateFood(INITIAL_SNAKE));
    onScoreChange(0);
  };

  const moveSnake = useCallback(() => {
    if (isGameOver || isPaused) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = { ...head };

      switch (direction) {
        case 'UP': newHead.y -= 1; break;
        case 'DOWN': newHead.y += 1; break;
        case 'LEFT': newHead.x -= 1; break;
        case 'RIGHT': newHead.x += 1; break;
      }

      // Check collisions
      if (
        newHead.x < 0 || newHead.x >= GRID_SIZE ||
        newHead.y < 0 || newHead.y >= GRID_SIZE ||
        prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)
      ) {
        setIsGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food
      if (newHead.x === food.x && newHead.y === food.y) {
        const newScore = score + 10;
        setScore(newScore);
        onScoreChange(newScore);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, isGameOver, isPaused, score, generateFood, onScoreChange]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction !== 'DOWN') setDirection('UP'); break;
        case 'ArrowDown': if (direction !== 'UP') setDirection('DOWN'); break;
        case 'ArrowLeft': if (direction !== 'RIGHT') setDirection('LEFT'); break;
        case 'ArrowRight': if (direction !== 'LEFT') setDirection('RIGHT'); break;
        case ' ': 
          if (isGameOver) resetGame();
          else setIsPaused(p => !p);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, isGameOver]);

  const animate = useCallback((time: number) => {
    if (time - lastUpdate.current > GAME_SPEED) {
      moveSnake();
      lastUpdate.current = time;
    }
    
    // Drawing
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const cellSize = canvas.width / GRID_SIZE;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw Food
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ff0055';
        ctx.fillStyle = '#ff0055';
        ctx.beginPath();
        ctx.arc(
          food.x * cellSize + cellSize / 2,
          food.y * cellSize + cellSize / 2,
          cellSize / 3,
          0,
          Math.PI * 2
        );
        ctx.fill();

        // Draw Snake
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#39ff14';
        snake.forEach((segment, index) => {
          ctx.fillStyle = index === 0 ? '#39ff14' : 'rgba(57, 255, 20, 0.7)';
          ctx.beginPath();
          const r = 4;
          const x = segment.x * cellSize + 2;
          const y = segment.y * cellSize + 2;
          const w = cellSize - 4;
          const h = cellSize - 4;
          ctx.roundRect(x, y, w, h, r);
          ctx.fill();
        });
        ctx.shadowBlur = 0;
      }
    }
    
    requestRef.current = requestAnimationFrame(animate);
  }, [food, moveSnake, snake]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [animate]);

  return (
    <div className="relative w-full h-full flex items-center justify-center" id="snake-game-viewport">
      <canvas
        ref={canvasRef}
        width={400}
        height={400}
        className="w-[min(400px,80vw)] h-[min(400px,80vw)] aspect-square rounded-lg"
        id="snake-canvas"
      />

      <AnimatePresence>
        {(isPaused || isGameOver) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md"
          >
            {isGameOver ? (
              <>
                <motion.h2 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-5xl font-black text-red-500 mb-2 tracking-tighter italic shadow-red-500/20 shadow-2xl"
                >
                  TERMINATED
                </motion.h2>
                <p className="text-zinc-400 mb-8 font-mono tracking-widest text-xs uppercase">Core_System_Failure</p>
                <button
                  onClick={resetGame}
                  className="px-10 py-3 bg-red-500 text-white rounded-full font-black tracking-widest hover:bg-red-400 transition-all shadow-[0_0_20px_rgba(239,68,68,0.4)] uppercase text-xs"
                >
                  Restart_Sequence
                </button>
              </>
            ) : (
              <>
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="text-center"
                >
                  <h2 className="text-4xl font-black text-cyan-400 mb-2 tracking-tighter italic">READY_PLAYER_01</h2>
                  <p className="text-cyan-400/40 mb-8 font-mono text-xs uppercase tracking-[0.3em]">Syncing Neural Interface...</p>
                  <button
                    onClick={() => setIsPaused(false)}
                    className="px-10 py-3 bg-cyan-500 text-black rounded-full font-black tracking-widest hover:scale-105 transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)] uppercase text-xs"
                  >
                    Engage_Core
                  </button>
                </motion.div>
                <div className="absolute bottom-12 flex gap-12 opacity-30">
                   <div className="flex flex-col items-center gap-1">
                      <span className="text-[9px] uppercase tracking-widest font-bold">Move</span>
                      <div className="text-[10px] font-mono border border-white/20 px-2 rounded tracking-tighter">ARROWS</div>
                   </div>
                   <div className="flex flex-col items-center gap-1">
                      <span className="text-[9px] uppercase tracking-widest font-bold">Pause</span>
                      <div className="text-[10px] font-mono border border-white/20 px-2 rounded tracking-tighter">SPACE</div>
                   </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
