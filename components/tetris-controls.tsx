"use client";

import { ChevronDown, ChevronLeft, ChevronRight, RotateCw } from "lucide-react";

interface TetrisControlsProps {
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onMoveDown: () => void;
  onRotate: () => void;
}

function ControlButton({
  onPress,
  children,
  label,
}: {
  onPress: () => void;
  children: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onPointerDown={(e) => {
        e.preventDefault();
        onPress();
      }}
      className="flex items-center justify-center w-14 h-14 rounded-xl bg-secondary/50 border border-border text-foreground/80 active:bg-primary/20 active:text-primary transition-colors"
      aria-label={label}
    >
      {children}
    </button>
  );
}

export function TetrisControls({
  onMoveLeft,
  onMoveRight,
  onMoveDown,
  onRotate,
}: TetrisControlsProps) {
  return (
    <div className="flex items-center justify-center gap-3 md:hidden py-4">
      <ControlButton onPress={onMoveLeft} label="Move left">
        <ChevronLeft className="w-6 h-6" />
      </ControlButton>
      <div className="flex flex-col gap-2">
        <ControlButton onPress={onRotate} label="Rotate">
          <RotateCw className="w-5 h-5" />
        </ControlButton>
        <ControlButton onPress={onMoveDown} label="Soft drop">
          <ChevronDown className="w-6 h-6" />
        </ControlButton>
      </div>
      <ControlButton onPress={onMoveRight} label="Move right">
        <ChevronRight className="w-6 h-6" />
      </ControlButton>
    </div>
  );
}
