import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import "./Paint.css";

const W = 400;
const H = 240;

type Point = {
  x: number;
  y: number;
};

export default function Paint() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef<Point | null>(null);
  const [tool, setTool] = useState<"pencil" | "eraser">("pencil");

  const context = () => canvas.current!.getContext("2d")!;

  useEffect(() => {
    const ctx = context();
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, W, H);
  }, []);

  const point = (e: PointerEvent): Point => {
    const box = canvas.current!.getBoundingClientRect();

    return {
      x: Math.floor(e.clientX - box.left - 1),
      y: Math.floor(e.clientY - box.top - 1),
    };
  };

  const stroke = (a: Point, b: Point) => {
    const ctx = context();
    const sz = tool === "pencil" ? 1 : 12;
    const steps = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y), 1);

    ctx.fillStyle = tool === "pencil" ? "#000" : "#fff";

    for (let i = 0; i <= steps; ++i) {
      ctx.fillRect(
        Math.round(a.x + ((b.x - a.x) * i) / steps) - Math.floor(sz / 2),
        Math.round(a.y + ((b.y - a.y) * i) / steps) - Math.floor(sz / 2),
        sz,
        sz,
      );
    }
  };

  return (
    <div className="paint">
      <div className="paint-tools">
        {(["pencil", "eraser"] as const).map((t) => (
          <button
            key={t}
            className={t === tool ? "selected" : ""}
            onClick={() => setTool(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <canvas
        ref={canvas}
        width={W}
        height={H}
        onPointerDown={(e) => {
          if (e.button !== 0) return;

          e.currentTarget.setPointerCapture(e.pointerId);
          last.current = point(e);
          stroke(last.current, last.current);
        }}
        onPointerMove={(e) => {
          if (!last.current) return;

          const nxt = point(e);
          stroke(last.current, nxt);
          last.current = nxt;
        }}
        onLostPointerCapture={() => (last.current = null)}
      />
    </div>
  );
}
