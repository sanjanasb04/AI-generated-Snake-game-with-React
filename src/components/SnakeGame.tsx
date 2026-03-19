import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Trophy, RotateCcw, Play } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 60;

type Point = { x: number; y: number };

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 15, y: 5 });
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  const directionRef = useRef(direction);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setFood(generateFood(INITIAL_SNAKE));
    setIsGameOver(false);
    setIsPaused(false);
    setScore(0);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && isGameOver) {
        resetGame();
        return;
      }

      if (e.key === ' ' && !isGameOver) {
        setIsPaused(p => !p);
        return;
      }

      if (isPaused || isGameOver) return;

      const currentDir = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          if (currentDir.y !== 1) directionRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
          if (currentDir.y !== -1) directionRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
          if (currentDir.x !== 1) directionRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
          if (currentDir.x !== -1) directionRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPaused, isGameOver]);

  useEffect(() => {
    if (isPaused || isGameOver) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        // Check collisions
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE ||
          prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)
        ) {
          setIsGameOver(true);
          setHighScore(prev => Math.max(prev, score));
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => s + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(intervalId);
  }, [isPaused, isGameOver, food, generateFood, score]);

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-2xl mx-auto">
      {/* Score Board */}
      <div className="flex gap-8 bg-[#000] p-4 border-2 border-[#00FFFF] w-full justify-center relative">
        <div className="absolute top-0 left-0 w-full h-full bg-[#00FFFF]/10 animate-pulse pointer-events-none" />
        <div className="flex flex-col items-center px-4 z-10">
          <span className="text-2xl font-sans text-[#FF00FF] uppercase tracking-widest mb-1">SCORE.DAT</span>
          <span className="text-xl md:text-2xl font-mono text-[#00FFFF]">
            {score.toString().padStart(4, '0')}
          </span>
        </div>
        <div className="w-1 bg-[#FF00FF]" />
        <div className="flex flex-col items-center px-4 z-10">
          <span className="text-2xl font-sans text-[#FF00FF] uppercase tracking-widest mb-1 flex items-center gap-2">
            <Trophy className="w-5 h-5" /> HIGH_MEM
          </span>
          <span className="text-xl md:text-2xl font-mono text-[#00FFFF]">
            {highScore.toString().padStart(4, '0')}
          </span>
        </div>
      </div>

      {/* Game Board */}
      <div className="relative group w-full aspect-square max-w-[500px] border-4 border-[#FF00FF] bg-[#000] p-1">
        <div 
          className="relative w-full h-full bg-[#050505]"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
          }}
        >
          {/* Grid Background */}
          <div className="absolute inset-0 opacity-20" 
               style={{
                 backgroundImage: 'linear-gradient(to right, #00FFFF 1px, transparent 1px), linear-gradient(to bottom, #00FFFF 1px, transparent 1px)',
                 backgroundSize: `${100/GRID_SIZE}% ${100/GRID_SIZE}%`
               }} 
          />

          {/* Snake */}
          {snake.map((segment, index) => {
            const isHead = index === 0;
            const opacity = isHead ? 1 : Math.max(0.2, 1 - (index / Math.max(snake.length, 1)));
            
            return (
              <div
                key={`${segment.x}-${segment.y}-${index}`}
                className={`relative z-10 ${isHead ? 'bg-[#00FFFF] z-20' : 'bg-[#00FFFF]'}`}
                style={{
                  gridColumnStart: segment.x + 1,
                  gridRowStart: segment.y + 1,
                  opacity: opacity,
                  boxShadow: isHead ? '0 0 10px #00FFFF' : 'none',
                }}
              >
                {isHead && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-2 h-2 bg-[#FF00FF]" />
                  </div>
                )}
              </div>
            );
          })}

          {/* Food */}
          <div
            className="relative z-10 bg-[#FF00FF] shadow-[0_0_15px_#FF00FF] animate-pulse"
            style={{
              gridColumnStart: food.x + 1,
              gridRowStart: food.y + 1,
            }}
          />

          {/* Overlays */}
          {(isGameOver || isPaused) && (
            <div className="absolute inset-0 z-30 bg-[#000]/90 flex flex-col items-center justify-center border-2 border-[#00FFFF] m-2">
              {isGameOver ? (
                <>
                  <h2 className="text-2xl md:text-3xl font-mono text-[#FF00FF] mb-4 glitch-text text-center" data-text="FATAL_ERROR">FATAL_ERROR</h2>
                  <p className="text-[#00FFFF] font-sans text-3xl mb-8">DUMP_SCORE: {score}</p>
                  <button
                    onClick={resetGame}
                    className="flex items-center gap-2 px-6 py-3 bg-[#FF00FF] text-[#000] hover:bg-[#00FFFF] transition-colors font-mono uppercase tracking-wider text-sm md:text-base border-2 border-transparent hover:border-[#FF00FF]"
                  >
                    <RotateCcw className="w-5 h-5" /> REBOOT.exe
                  </button>
                </>
              ) : (
                <>
                  <h2 className="text-2xl md:text-3xl font-mono text-[#00FFFF] mb-8 glitch-text text-center" data-text="AWAITING_INPUT">AWAITING_INPUT</h2>
                  <button
                    onClick={() => setIsPaused(false)}
                    className="flex items-center gap-2 px-8 py-4 bg-[#00FFFF] text-[#000] hover:bg-[#FF00FF] transition-colors font-mono uppercase tracking-wider text-sm md:text-base border-2 border-transparent hover:border-[#00FFFF]"
                  >
                    <Play className="w-6 h-6" /> EXECUTE
                  </button>
                  <p className="mt-6 text-[#FF00FF] font-sans text-2xl text-center animate-pulse">INPUT: ARROW_KEYS<br/>HALT: SPACEBAR</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
