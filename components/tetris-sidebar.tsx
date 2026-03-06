"use client";

import { useRef, useEffect } from "react";

const PREVIEW_CELL = 24;

interface NextPiecePreviewProps {
  piece: { shape: number[][]; color: string; type: string };
}

export function NextPiecePreview({ piece }: NextPiecePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 5 * PREVIEW_CELL;
    ctx.clearRect(0, 0, size, size);

    const shape = piece.shape;
    const rows = shape.length;
    const cols = shape[0].length;
    const offsetX = (5 * PREVIEW_CELL - cols * PREVIEW_CELL) / 2;
    const offsetY = (5 * PREVIEW_CELL - rows * PREVIEW_CELL) / 2;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (shape[y][x]) {
          const px = offsetX + x * PREVIEW_CELL;
          const py = offsetY + y * PREVIEW_CELL;

          ctx.shadowColor = piece.color;
          ctx.shadowBlur = 8;
          ctx.fillStyle = piece.color;
          ctx.fillRect(px + 1, py + 1, PREVIEW_CELL - 2, PREVIEW_CELL - 2);
          ctx.shadowBlur = 0;

          ctx.fillStyle = "rgba(255,255,255,0.2)";
          ctx.fillRect(px + 1, py + 1, PREVIEW_CELL - 2, 2);
          ctx.fillRect(px + 1, py + 1, 2, PREVIEW_CELL - 2);

          ctx.fillStyle = "rgba(0,0,0,0.2)";
          ctx.fillRect(
            px + 1,
            py + PREVIEW_CELL - 3,
            PREVIEW_CELL - 2,
            2
          );
          ctx.fillRect(
            px + PREVIEW_CELL - 3,
            py + 1,
            2,
            PREVIEW_CELL - 2
          );
        }
      }
    }
  }, [piece]);

  return (
    <canvas
      ref={canvasRef}
      width={5 * PREVIEW_CELL}
      height={5 * PREVIEW_CELL}
      className="mx-auto"
    />
  );
}

interface StatDisplayProps {
  label: string;
  value: number | string;
  glow?: string;
}

function StatDisplay({ label, value, glow }: StatDisplayProps) {
  return (
    <div className="text-center">
      <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1">
        {label}
      </div>
      <div
        className="text-2xl font-mono font-bold text-foreground"
        style={{
          textShadow: glow ? `0 0 10px ${glow}, 0 0 20px ${glow}` : undefined,
        }}
      >
        {value}
      </div>
    </div>
  );
}

interface TetrisSidebarProps {
  nextPiece: { shape: number[][]; color: string; type: string };
  score: number;
  lines: number;
  combo: number;
  showControls: boolean;
}

export function TetrisSidebar({
  nextPiece,
  score,
  lines,
  combo,
  showControls,
}: TetrisSidebarProps) {
  return (
    <div className="flex flex-col gap-6">
      {/* Next Piece */}
      <div
        className="rounded-lg border border-border p-4"
        style={{
          background: "rgba(8, 8, 22, 0.8)",
          boxShadow: "0 0 15px rgba(0, 245, 255, 0.05)",
        }}
      >
        <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3 text-center">
          Next
        </div>
        <NextPiecePreview piece={nextPiece} />
      </div>

      {/* Stats */}
      <div
        className="rounded-lg border border-border p-4 flex flex-col gap-4"
        style={{
          background: "rgba(8, 8, 22, 0.8)",
          boxShadow: "0 0 15px rgba(0, 245, 255, 0.05)",
        }}
      >
        <StatDisplay label="Score" value={score.toLocaleString()} glow="#00e5ff" />
        <StatDisplay label="Lines" value={lines} glow="#ff2d95" />
        {combo > 1 && (
          <div className="text-center">
            <div
              className="text-lg font-mono font-bold animate-pulse"
              style={{
                color: "#ffd700",
                textShadow: "0 0 10px #ffd700, 0 0 20px #ff6b00",
              }}
            >
              {combo}x Combo!
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      {showControls && (
        <div
          className="rounded-lg border border-border p-4"
          style={{
            background: "rgba(8, 8, 22, 0.8)",
          }}
        >
          <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3 text-center">
            Controls
          </div>
          <div className="flex flex-col gap-1.5 text-xs font-mono text-muted-foreground">
            <div className="flex justify-between">
              <span className="text-foreground/60">Move</span>
              <span className="text-foreground/80">{"<- ->"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground/60">Rotate</span>
              <span className="text-foreground/80">{"^"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground/60">Soft Drop</span>
              <span className="text-foreground/80">{"v"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground/60">Pause</span>
              <span className="text-foreground/80">Esc</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
