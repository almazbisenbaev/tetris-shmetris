"use client";

import { useRef, useEffect } from "react";
import type { Board, Position, LineClearEffect } from "@/hooks/use-tetris";
import { BOARD_WIDTH, BOARD_HEIGHT } from "@/hooks/use-tetris";

const CELL_SIZE = 30;
const CANVAS_WIDTH = BOARD_WIDTH * CELL_SIZE;
const CANVAS_HEIGHT = BOARD_HEIGHT * CELL_SIZE;

interface TetrisBoardProps {
  board: Board;
  currentPiece: { shape: number[][]; color: string };
  position: Position;
  ghostPosition: Position;
  lineClearEffect: LineClearEffect | null;
}

// A fragment from a broken brick
interface Fragment {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

// Tiny sparkle particle
interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return [r, g, b];
}

function rgba(hex: string, a: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

// Lighten a hex color for highlights
function lighten(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgb(${Math.min(255, r + amount)},${Math.min(255, g + amount)},${Math.min(255, b + amount)})`;
}

export function TetrisBoard(props: TetrisBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(props);
  stateRef.current = props;

  // Visual state refs - never cause re-renders
  const fragmentsRef = useRef<Fragment[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const shakeRef = useRef(0);
  const visualXOffsetRef = useRef(0);
  const prevXRef = useRef(props.position.x);
  const rotationPulseRef = useRef(0);
  const prevShapeRef = useRef(props.currentPiece.shape);
  const prevLineClearRef = useRef<LineClearEffect | null>(null);
  const glowPhaseRef = useRef(0);
  // Flash overlay: full-screen white flash on line clear
  const flashRef = useRef(0);

  // Detect horizontal movement
  useEffect(() => {
    const dx = props.position.x - prevXRef.current;
    if (Math.abs(dx) === 1) {
      visualXOffsetRef.current -= dx * CELL_SIZE;
    }
    prevXRef.current = props.position.x;
  }, [props.position.x]);

  // Detect rotation
  useEffect(() => {
    if (props.currentPiece.shape !== prevShapeRef.current) {
      rotationPulseRef.current = 1;
    }
    prevShapeRef.current = props.currentPiece.shape;
  }, [props.currentPiece.shape]);

  // Detect line clear -> spawn explosion fragments
  useEffect(() => {
    if (
      props.lineClearEffect &&
      props.lineClearEffect !== prevLineClearRef.current
    ) {
      const { rows, rowColors } = props.lineClearEffect;
      const newFragments: Fragment[] = [];
      const newSparks: Spark[] = [];

      for (let ri = 0; ri < rows.length; ri++) {
        const row = rows[ri];
        const colors = rowColors[ri];
        for (let x = 0; x < BOARD_WIDTH; x++) {
          const color = colors[x] || "#00e5ff";
          const cellCenterX = x * CELL_SIZE + CELL_SIZE / 2;
          const cellCenterY = row * CELL_SIZE + CELL_SIZE / 2;

          // Each cell breaks into 4-6 fragments
          const fragCount = 4 + Math.floor(Math.random() * 3);
          for (let i = 0; i < fragCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 6;
            newFragments.push({
              x: cellCenterX + (Math.random() - 0.5) * CELL_SIZE * 0.4,
              y: cellCenterY + (Math.random() - 0.5) * CELL_SIZE * 0.4,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 2 - Math.random() * 3,
              rotation: Math.random() * Math.PI * 2,
              rotationSpeed: (Math.random() - 0.5) * 12,
              color,
              life: 1,
              maxLife: 0.6 + Math.random() * 0.6,
              size: 3 + Math.random() * 5,
            });
          }

          // Tiny bright sparks for extra flair
          const sparkCount = 3 + Math.floor(Math.random() * 4);
          for (let i = 0; i < sparkCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 3 + Math.random() * 8;
            newSparks.push({
              x: cellCenterX,
              y: cellCenterY,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 2,
              color: lighten(color, 120),
              life: 1,
              maxLife: 0.3 + Math.random() * 0.3,
              size: 1 + Math.random() * 2,
            });
          }
        }
      }

      fragmentsRef.current = [...fragmentsRef.current, ...newFragments];
      sparksRef.current = [...sparksRef.current, ...newSparks];
      shakeRef.current = rows.length * 6;
      flashRef.current = 0.5;
    }
    prevLineClearRef.current = props.lineClearEffect;
  }, [props.lineClearEffect]);

  // Persistent RAF render loop
  useEffect(() => {
    let running = true;
    let lastTime = performance.now();

    const loop = (time: number) => {
      if (!running) return;
      const dt = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;

      // Interpolations
      visualXOffsetRef.current *= 0.7;
      if (Math.abs(visualXOffsetRef.current) < 0.3)
        visualXOffsetRef.current = 0;

      rotationPulseRef.current *= 0.88;
      if (rotationPulseRef.current < 0.01) rotationPulseRef.current = 0;

      shakeRef.current *= 0.88;
      if (shakeRef.current < 0.2) shakeRef.current = 0;

      flashRef.current *= 0.9;
      if (flashRef.current < 0.005) flashRef.current = 0;

      glowPhaseRef.current += dt * 2;

      // Update fragments (brick pieces with rotation and gravity)
      const frags = fragmentsRef.current;
      for (let i = frags.length - 1; i >= 0; i--) {
        const f = frags[i];
        f.x += f.vx * dt * 60;
        f.y += f.vy * dt * 60;
        f.vy += 0.18; // gravity
        f.vx *= 0.99; // air resistance
        f.rotation += f.rotationSpeed * dt;
        f.life -= dt / f.maxLife;
        if (f.life <= 0) frags.splice(i, 1);
      }

      // Update sparks (tiny, fast, fade quickly)
      const sparks = sparksRef.current;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx * dt * 60;
        s.y += s.vy * dt * 60;
        s.vy += 0.1;
        s.life -= dt / s.maxLife;
        if (s.life <= 0) sparks.splice(i, 1);
      }

      // Render
      render();
      requestAnimationFrame(loop);
    };

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const { board, currentPiece, position, ghostPosition } =
        stateRef.current;

      ctx.save();

      // Screen shake
      if (shakeRef.current > 0) {
        ctx.translate(
          (Math.random() - 0.5) * shakeRef.current,
          (Math.random() - 0.5) * shakeRef.current
        );
      }

      // Background
      ctx.fillStyle = "#06060f";
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Grid lines
      const gridAlpha =
        0.08 + Math.sin(glowPhaseRef.current * 0.5) * 0.02;
      ctx.strokeStyle = `rgba(80, 80, 160, ${gridAlpha})`;
      ctx.lineWidth = 0.5;
      for (let x = 0; x <= BOARD_WIDTH; x++) {
        ctx.beginPath();
        ctx.moveTo(x * CELL_SIZE, 0);
        ctx.lineTo(x * CELL_SIZE, CANVAS_HEIGHT);
        ctx.stroke();
      }
      for (let y = 0; y <= BOARD_HEIGHT; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * CELL_SIZE);
        ctx.lineTo(CANVAS_WIDTH, y * CELL_SIZE);
        ctx.stroke();
      }

      // Locked cells (no flash on clearing rows anymore - they get removed immediately)
      for (let y = 0; y < BOARD_HEIGHT; y++) {
        for (let x = 0; x < BOARD_WIDTH; x++) {
          const color = board[y][x];
          if (color) {
            drawCell(ctx, x, y, color, 1, 0.8, 0, 0);
          }
        }
      }

      // Ghost piece
      for (let y = 0; y < currentPiece.shape.length; y++) {
        for (let x = 0; x < currentPiece.shape[y].length; x++) {
          if (currentPiece.shape[y][x]) {
            const drawX = ghostPosition.x + x;
            const drawY = ghostPosition.y + y;
            if (drawY >= 0 && drawY < BOARD_HEIGHT) {
              const px = drawX * CELL_SIZE;
              const py = drawY * CELL_SIZE;
              ctx.strokeStyle = rgba(currentPiece.color, 0.25);
              ctx.lineWidth = 1.5;
              ctx.setLineDash([3, 3]);
              ctx.strokeRect(px + 2, py + 2, CELL_SIZE - 4, CELL_SIZE - 4);
              ctx.setLineDash([]);
              ctx.fillStyle = rgba(currentPiece.color, 0.06);
              ctx.fillRect(px + 2, py + 2, CELL_SIZE - 4, CELL_SIZE - 4);
            }
          }
        }
      }

      // Current piece with smooth offset and rotation pulse
      const xOff = visualXOffsetRef.current;
      const pulse = rotationPulseRef.current;
      const pulseScale = 1 + pulse * 0.12;
      const pulseGlow = 1 + pulse * 2;

      for (let y = 0; y < currentPiece.shape.length; y++) {
        for (let x = 0; x < currentPiece.shape[y].length; x++) {
          if (currentPiece.shape[y][x]) {
            const drawX = position.x + x;
            const drawY = position.y + y;
            if (drawY >= 0 && drawY < BOARD_HEIGHT) {
              drawCell(
                ctx,
                drawX,
                drawY,
                currentPiece.color,
                1,
                pulseGlow,
                xOff,
                0,
                pulseScale
              );
            }
          }
        }
      }

      // Rotation ring
      if (pulse > 0.1) {
        const cx =
          (position.x + currentPiece.shape[0].length / 2) * CELL_SIZE +
          xOff;
        const cy =
          (position.y + currentPiece.shape.length / 2) * CELL_SIZE;
        const radius =
          currentPiece.shape.length * CELL_SIZE * 0.5 * (1 + pulse * 0.3);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(currentPiece.color, pulse * 0.3);
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Draw fragments (brick pieces flying away)
      const frags = fragmentsRef.current;
      for (let i = 0; i < frags.length; i++) {
        const f = frags[i];
        const a = Math.max(0, f.life);
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rotation);
        ctx.globalAlpha = a;
        ctx.shadowColor = f.color;
        ctx.shadowBlur = 6 * a;
        // Main fragment body
        ctx.fillStyle = f.color;
        const half = f.size * (0.4 + a * 0.6) * 0.5;
        ctx.fillRect(-half, -half, half * 2, half * 2);
        // Bright highlight on fragment
        ctx.fillStyle = `rgba(255,255,255,${a * 0.35})`;
        ctx.fillRect(-half, -half, half * 2, 1.5);
        ctx.fillRect(-half, -half, 1.5, half * 2);
        ctx.restore();
      }

      // Draw sparks (tiny bright dots)
      ctx.shadowBlur = 0;
      const sparks = sparksRef.current;
      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        const a = Math.max(0, s.life);
        ctx.globalAlpha = a;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 4 * a;
        const sz = s.size * (0.3 + a * 0.7);
        ctx.beginPath();
        ctx.arc(s.x, s.y, sz, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;

      // Full-screen white flash overlay
      if (flashRef.current > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${flashRef.current * 0.3})`;
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      }

      ctx.restore();
    };

    requestAnimationFrame(loop);
    return () => {
      running = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="rounded-lg"
        style={{
          border: "2px solid rgba(100, 100, 200, 0.2)",
          boxShadow: `
            0 0 30px rgba(0, 229, 255, 0.08),
            0 0 60px rgba(255, 45, 149, 0.04),
            inset 0 0 40px rgba(0, 0, 20, 0.6)
          `,
        }}
      />
    </div>
  );
}

function drawCell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  alpha: number,
  glowMul: number,
  offsetX: number,
  offsetY: number,
  scale: number = 1
) {
  const cx = x * CELL_SIZE + CELL_SIZE / 2 + offsetX;
  const cy = y * CELL_SIZE + CELL_SIZE / 2 + offsetY;
  const half = (CELL_SIZE / 2 - 1) * scale;

  ctx.globalAlpha = alpha;

  // Outer glow
  ctx.shadowColor = color;
  ctx.shadowBlur = 8 * glowMul;

  // Main fill
  ctx.fillStyle = color;
  ctx.fillRect(cx - half, cy - half, half * 2, half * 2);

  ctx.shadowBlur = 0;

  // Top-left highlight
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(cx - half, cy - half, half * 2, 2.5);
  ctx.fillRect(cx - half, cy - half, 2.5, half * 2);

  // Bottom-right shadow
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.fillRect(cx - half, cy + half - 2.5, half * 2, 2.5);
  ctx.fillRect(cx + half - 2.5, cy - half, 2.5, half * 2);

  // Inner glow
  const [r, g, b] = hexToRgb(color);
  ctx.fillStyle = `rgba(${Math.min(255, r + 60)},${Math.min(255, g + 60)},${Math.min(255, b + 60)},0.15)`;
  ctx.fillRect(cx - half + 4, cy - half + 4, half * 2 - 8, half * 2 - 8);

  ctx.globalAlpha = 1;
}
