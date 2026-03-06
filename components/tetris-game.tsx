"use client";

import { useState } from "react";
import { useTetris } from "@/hooks/use-tetris";
import { TetrisBoard } from "./tetris-board";
import { TetrisSidebar } from "./tetris-sidebar";
import { TetrisControls } from "./tetris-controls";
import { Play, Pause, RotateCcw } from "lucide-react";

function BackgroundGlow() {
  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        background: `
          radial-gradient(ellipse 600px 400px at 20% 15%, rgba(0, 229, 255, 0.06), transparent),
          radial-gradient(ellipse 500px 500px at 80% 75%, rgba(255, 45, 149, 0.04), transparent),
          radial-gradient(ellipse 400px 300px at 60% 30%, rgba(57, 255, 20, 0.03), transparent),
          radial-gradient(ellipse 350px 350px at 35% 85%, rgba(255, 107, 0, 0.03), transparent)
        `,
      }}
    />
  );
}

function HomeScreen({
  onStart,
  showControls,
  onToggleControls,
}: {
  onStart: () => void;
  showControls: boolean;
  onToggleControls: () => void;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden">
      <BackgroundGlow />

      <div className="relative flex flex-col items-center gap-12">
        {/* Title */}
        <div className="flex flex-col items-center gap-4">
          <h1
            className="text-6xl md:text-8xl font-mono font-bold tracking-tighter text-foreground text-balance text-center"
            style={{
              textShadow:
                "0 0 30px rgba(0, 229, 255, 0.5), 0 0 60px rgba(255, 45, 149, 0.25), 0 0 90px rgba(57, 255, 20, 0.12)",
            }}
          >
            TETRIS
          </h1>
          <p className="text-muted-foreground font-mono text-sm tracking-widest uppercase">
            Neon Edition
          </p>
        </div>

        {/* Play button */}
        <button
          onClick={onStart}
          className="group relative flex items-center justify-center w-40 h-40 rounded-full transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
          style={{
            background:
              "radial-gradient(circle, rgba(0, 229, 255, 0.15) 0%, rgba(0, 229, 255, 0.03) 70%, transparent 100%)",
            border: "2px solid rgba(0, 229, 255, 0.35)",
            boxShadow:
              "0 0 30px rgba(0, 229, 255, 0.15), inset 0 0 30px rgba(0, 229, 255, 0.05)",
          }}
        >
          {/* Pulsing ring */}
          <span
            className="absolute inset-0 rounded-full animate-ping"
            style={{
              border: "1px solid rgba(0, 229, 255, 0.2)",
              animationDuration: "2s",
            }}
          />
          <Play
            className="w-14 h-14 ml-2"
            style={{
              color: "#00e5ff",
              filter: "drop-shadow(0 0 12px rgba(0, 229, 255, 0.5))",
            }}
          />
        </button>

        {/* Show Controls toggle */}
        <button
          onClick={onToggleControls}
          className="flex items-center gap-3 font-mono text-xs cursor-pointer transition-colors"
          style={{ color: "rgba(255, 255, 255, 0.5)" }}
        >
          <span
            className="relative inline-flex items-center w-9 h-5 rounded-full transition-colors duration-200"
            style={{
              background: showControls
                ? "rgba(0, 229, 255, 0.3)"
                : "rgba(255, 255, 255, 0.1)",
              border: `1px solid ${showControls ? "rgba(0, 229, 255, 0.5)" : "rgba(255, 255, 255, 0.15)"}`,
            }}
          >
            <span
              className="inline-block w-3.5 h-3.5 rounded-full transition-all duration-200"
              style={{
                background: showControls ? "#00e5ff" : "rgba(255, 255, 255, 0.3)",
                boxShadow: showControls
                  ? "0 0 6px rgba(0, 229, 255, 0.5)"
                  : "none",
                transform: showControls
                  ? "translateX(17px)"
                  : "translateX(2px)",
              }}
            />
          </span>
          <span className="uppercase tracking-widest">
            Show Controls
          </span>
        </button>
      </div>
    </div>
  );
}

function GameplayScreen({
  onHome,
  showControls,
}: {
  onHome: () => void;
  showControls: boolean;
}) {
  const {
    board,
    currentPiece,
    position,
    ghostPosition,
    nextPiece,
    score,
    lines,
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
  } = useTetris();

  // Auto-start when this screen mounts
  const [hasStarted, setHasStarted] = useState(false);
  if (!hasStarted) {
    setHasStarted(true);
    setTimeout(() => startGame(), 0);
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 relative overflow-hidden">
      <BackgroundGlow />

      <div className="flex flex-col md:flex-row items-start gap-6 relative">
        {/* Game Board */}
        <div className="relative">
          <TetrisBoard
            board={board}
            currentPiece={currentPiece}
            position={position}
            ghostPosition={ghostPosition}
            lineClearEffect={lineClearEffect}
          />

          {/* Overlay: Game Over / Pause */}
          {gameOver && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center rounded-lg"
              style={{
                background: "rgba(8, 8, 22, 0.85)",
                backdropFilter: "blur(4px)",
              }}
            >
              <div
                className="text-3xl font-mono font-bold mb-2 text-foreground"
                style={{
                  textShadow: "0 0 15px rgba(255, 95, 95, 0.5)",
                }}
              >
                GAME OVER
              </div>
              <div className="text-muted-foreground font-mono text-sm mb-6">
                Score: {score.toLocaleString()}
              </div>
              <div className="flex flex-col items-center gap-3">
                <button
                  onClick={startGame}
                  className="flex items-center gap-2 px-6 py-3 rounded-lg font-mono text-sm font-semibold transition-all cursor-pointer hover:scale-105"
                  style={{
                    background: "rgba(0, 229, 255, 0.15)",
                    border: "1px solid rgba(0, 229, 255, 0.3)",
                    color: "#00e5ff",
                    boxShadow: "0 0 15px rgba(0, 229, 255, 0.1)",
                  }}
                >
                  <RotateCcw className="w-4 h-4" />
                  Play Again
                </button>
                <button
                  onClick={onHome}
                  className="font-mono text-xs text-muted-foreground transition-colors cursor-pointer hover:text-foreground"
                >
                  Back to Menu
                </button>
              </div>
            </div>
          )}

          {isPaused && !gameOver && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center rounded-lg"
              style={{
                background: "rgba(8, 8, 22, 0.85)",
                backdropFilter: "blur(4px)",
              }}
            >
              <div
                className="text-3xl font-mono font-bold mb-6 text-foreground"
                style={{
                  textShadow: "0 0 15px rgba(255, 229, 102, 0.4)",
                }}
              >
                PAUSED
              </div>
              <button
                onClick={togglePause}
                className="flex items-center gap-2 px-6 py-3 rounded-lg font-mono text-sm font-semibold transition-all cursor-pointer hover:scale-105"
                style={{
                  background: "rgba(0, 229, 255, 0.15)",
                  border: "1px solid rgba(0, 229, 255, 0.3)",
                  color: "#00e5ff",
                  boxShadow: "0 0 15px rgba(0, 229, 255, 0.1)",
                }}
              >
                <Play className="w-4 h-4" />
                Resume
              </button>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="w-44 hidden md:block">
          <TetrisSidebar
            nextPiece={nextPiece}
            score={score}
            lines={lines}
            combo={combo}
            showControls={showControls}
          />
        </div>

        {/* Mobile stats row */}
        <div className="flex md:hidden gap-4 justify-center w-full">
          <div
            className="flex-1 rounded-lg border border-border p-3 text-center"
            style={{ background: "rgba(8, 8, 22, 0.8)" }}
          >
            <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
              Score
            </div>
            <div
              className="text-lg font-mono font-bold text-foreground"
              style={{ textShadow: "0 0 10px rgba(0, 245, 255, 0.3)" }}
            >
              {score.toLocaleString()}
            </div>
          </div>
          <div
            className="rounded-lg border border-border p-3 text-center"
            style={{ background: "rgba(8, 8, 22, 0.8)" }}
          >
            <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
              Lines
            </div>
            <div className="text-lg font-mono font-bold text-foreground">
              {lines}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile: Pause button */}
      {isPlaying && !gameOver && (
        <div className="md:hidden mt-2">
          <button
            onClick={togglePause}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-xs text-muted-foreground border border-border transition-colors cursor-pointer"
            style={{ background: "rgba(8, 8, 22, 0.8)" }}
          >
            {isPaused ? (
              <>
                <Play className="w-3 h-3" /> Resume
              </>
            ) : (
              <>
                <Pause className="w-3 h-3" /> Pause
              </>
            )}
          </button>
        </div>
      )}

      {/* Mobile Controls */}
      {isPlaying && !gameOver && !isPaused && (
        <TetrisControls
          onMoveLeft={moveLeft}
          onMoveRight={moveRight}
          onMoveDown={moveDown}
          onRotate={rotate}
        />
      )}
    </div>
  );
}

export function TetrisGame() {
  const [screen, setScreen] = useState<"home" | "game">("home");
  const [showControls, setShowControls] = useState(true);

  if (screen === "home") {
    return (
      <HomeScreen
        onStart={() => setScreen("game")}
        showControls={showControls}
        onToggleControls={() => setShowControls((v) => !v)}
      />
    );
  }

  return (
    <GameplayScreen
      onHome={() => setScreen("home")}
      showControls={showControls}
    />
  );
}
