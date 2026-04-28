import React, { useRef, useEffect, useState, useCallback } from 'react';

const GRID_SIZE = 25;
const CELL_SIZE = 16; // 25x16 = 400px canvas
const INITIAL_SNAKE = [{ x: 5, y: 12 }];
const INITIAL_DIRECTION = { x: 1, y: 0 };

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  
  // Game state refs for the loop
  const snakeRef = useRef([...INITIAL_SNAKE]);
  const directionRef = useRef({ ...INITIAL_DIRECTION });
  const nextDirectionRef = useRef({ ...INITIAL_DIRECTION });
  const foodRef = useRef({ x: 18, y: 12 });
  const lastUpdateRef = useRef(0);
  const speedRef = useRef(140); // ms per move
  const requestRef = useRef<number>();

  const generateFood = useCallback(() => {
    let newFood;
    let isOnSnake = true;
    while (isOnSnake) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      // eslint-disable-next-line no-loop-func
      isOnSnake = snakeRef.current.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    }
    foodRef.current = newFood;
  }, []);

  const resetGame = () => {
    snakeRef.current = [...INITIAL_SNAKE];
    directionRef.current = { ...INITIAL_DIRECTION };
    nextDirectionRef.current = { ...INITIAL_DIRECTION };
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setHasStarted(true);
    speedRef.current = 140;
    generateFood();
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (gameOver) {
      if (e.key === 'Enter') resetGame();
      return;
    }
    
    // Prevent default scrolling for arrows and space
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
      e.preventDefault();
    }

    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (directionRef.current.y === 0) nextDirectionRef.current = { x: 0, y: -1 };
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (directionRef.current.y === 0) nextDirectionRef.current = { x: 0, y: 1 };
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (directionRef.current.x === 0) nextDirectionRef.current = { x: -1, y: 0 };
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (directionRef.current.x === 0) nextDirectionRef.current = { x: 1, y: 0 };
        break;
      case ' ':
        setIsPaused(p => !p);
        break;
    }
  }, [gameOver]);

  // Handle focus behavior
  useEffect(() => {
    const handleWindowBlur = () => {
        if(hasStarted && !gameOver) {
            setIsPaused(true);
        }
    };
    window.addEventListener('blur', handleWindowBlur);
    return () => window.removeEventListener('blur', handleWindowBlur);
  }, [hasStarted, gameOver]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const update = useCallback((time: number) => {
    if (isPaused || gameOver || !hasStarted) {
      requestRef.current = requestAnimationFrame(update);
      return;
    }

    if (time - lastUpdateRef.current > speedRef.current) {
      directionRef.current = nextDirectionRef.current;
      const head = snakeRef.current[0];
      const newHead = {
        x: head.x + directionRef.current.x,
        y: head.y + directionRef.current.y
      };

      // Check wall collision
      if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
        setGameOver(true);
        if (score > highScore) setHighScore(score);
        return;
      }

      // Check self collision
      if (snakeRef.current.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        if (score > highScore) setHighScore(score);
        return;
      }

      snakeRef.current.unshift(newHead);

      // Check food collection
      if (newHead.x === foodRef.current.x && newHead.y === foodRef.current.y) {
        setScore(s => s + 10);
        speedRef.current = Math.max(50, speedRef.current - 3); // speed up
        generateFood();
      } else {
        snakeRef.current.pop();
      }

      lastUpdateRef.current = time;
    }

    draw();
    requestRef.current = requestAnimationFrame(update);
  }, [gameOver, isPaused, hasStarted, generateFood, score, highScore]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear background
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Grid (cyber-feel)
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for(let i=0; i<=GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(canvas.width, i * CELL_SIZE);
        ctx.stroke();
    }

    // Draw Food
    ctx.fillStyle = '#ec4899';
    ctx.shadowColor = '#ec4899';
    ctx.shadowBlur = 10;
    ctx.fillRect(foodRef.current.x * CELL_SIZE + 2, foodRef.current.y * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);
    ctx.shadowBlur = 0;

    // Draw Snake
    snakeRef.current.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#67e8f9' : '#22d3ee'; 
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = index === 0 ? 15 : 8;
      ctx.fillRect(segment.x * CELL_SIZE + 1, segment.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
    });
    ctx.shadowBlur = 0;
  }, []);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(update);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [update]);

  // Initial draw before start
  useEffect(() => {
    if (!hasStarted) {
      draw();
    }
  }, [hasStarted, draw]);

  return (
    <div className="relative font-sans flex flex-col items-center w-full max-w-lg z-10">
      {/* Score Header */}
      <div className="w-full flex justify-between items-end mb-6 px-4">
        <div className="flex flex-col items-start">
          <span className="text-[10px] text-slate-500 uppercase tracking-tighter font-mono">Score</span>
          <span className="text-2xl text-green-400 font-mono tracking-wider">{score.toString().padStart(6, '0')}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[10px] text-slate-500 uppercase tracking-tighter font-mono">High Score</span>
          <span className="text-2xl text-slate-200 font-mono tracking-wider">{highScore.toString().padStart(6, '0')}</span>
        </div>
      </div>

      {/* Game Board Container */}
      <div className="relative w-[400px] h-[400px] border border-cyan-500/20 shadow-[0_0_50px_rgba(6,182,212,0.1)] rounded-lg overflow-hidden flex items-center justify-center bg-black/80 ring-1 ring-white/5">
        <canvas
          ref={canvasRef}
          width={GRID_SIZE * CELL_SIZE}
          height={GRID_SIZE * CELL_SIZE}
          className="block w-full h-auto object-contain"
          style={{ width: `${GRID_SIZE * CELL_SIZE}px`, height: `${GRID_SIZE * CELL_SIZE}px` }}
        />

        {/* Overlays */}
        {!hasStarted && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-10">
             <div className="w-12 h-12 bg-cyan-500/10 rounded flex items-center justify-center mb-4 border border-cyan-500/30">
               <div className="w-4 h-4 bg-cyan-400 rotate-45" />
             </div>
             <h2 className="text-white text-2xl font-bold mb-2 tracking-widest">SNAKE<span className="text-cyan-400">RCDE</span></h2>
             <p className="text-slate-400 mb-8 text-xs uppercase tracking-[0.2em] leading-relaxed">
               Arrow Keys / WASD = Move<br/>Space = Pause
             </p>
             <button 
               onClick={resetGame}
               className="px-6 py-2 bg-white text-black text-sm font-bold uppercase tracking-widest hover:bg-cyan-400 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all rounded-sm"
             >
               Initialize
             </button>
             
             <div className="absolute top-4 left-4 font-mono text-[10px] text-cyan-500/50 uppercase">Zone_01 // Render_Mode: Ultra</div>
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-10">
             <h2 className="text-pink-500 text-3xl font-black tracking-widest mb-2 drop-shadow-[0_0_20px_rgba(236,72,153,0.5)]">SYSTEM_FAILURE</h2>
             <div className="text-slate-300 tracking-widest mb-8 text-sm p-4 border border-white/10 rounded-lg bg-white/5">
               <div className="text-[10px] text-slate-500 uppercase mb-1">Final Score</div>
               <div className="text-2xl font-mono text-white">{score.toString().padStart(6, '0')}</div>
             </div>
             <button 
               onClick={resetGame}
               className="px-6 py-2 bg-white text-black text-sm font-bold uppercase tracking-widest hover:bg-cyan-400 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all rounded-sm"
             >
               Reboot Sequence
             </button>
          </div>
        )}

        {isPaused && !gameOver && hasStarted && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center z-10">
             <h2 className="text-slate-200 text-xl font-bold tracking-[0.4em]">PAUSED</h2>
             <div className="w-8 h-[1px] bg-cyan-500/50 my-4" />
             <p className="text-slate-400 text-xs tracking-widest">PRESS SPACE</p>
          </div>
        )}
      </div>
    </div>
  );
}
