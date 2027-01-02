import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import "./Paint.css";
import { useFS } from "../store/fsStore";
import type { WindowState } from "../store/desktopStore";
import { getNode, isFile } from "../filesystem/filesystem";

const W = 400;
const H = 240;

type Point = {
  x: number;
  y: number;
};

export default function Paint({ win }: { win: WindowState }) {
  const file = useRef(win.props?.path as string[] | undefined);
  const [status, setStatus] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef<Point | null>(null);
  const [tool, setTool] = useState<"pencil" | "eraser" | "fill">("pencil");

  const context = () => canvas.current!.getContext("2d")!;

  useEffect(() => {
    const ctx = context();
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, W, H);

    const { root } = useFS.getState();
    const node = file.current && root && getNode(root, file.current);

    if (!node || !isFile(node) || !node.content) return;

    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0);
    img.src = node.content;
  }, []);

  const clear = () => {
    const ctx = context();
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, W, H);
    setStatus("");
  };

  const save = () => {
    const { root, mkdir, writeFile } = useFS.getState();
    if (!root) return;

    if (!file.current) {
      let name = "untitled.png";

      let n = 1;
      while (getNode(root, ["Pictures", name])) {
        name = `untitled  ${++n}.png`;
      }
      mkdir(["Pictures"]);
      file.current = ["Pictures", name];
    }

    const res = writeFile(file.current, canvas.current!.toDataURL());

    setStatus(res.ok ? `saved ${file.current.join("/")}` : "save failed");
  };

  const point = (e: PointerEvent): Point => {
    const box = canvas.current!.getBoundingClientRect();

    return {
      x: Math.floor(e.clientX - box.left - 1),
      y: Math.floor(e.clientY - box.top - 1),
    };
  };

  const fill = ({ x, y }: Point) => {
    const ctx = context();
    const img = ctx.getImageData(0, 0, W, H);
    const px = new Uint32Array(img.data.buffer);
    const stack = [[x, y]];

    while (stack.length) {
      const [cx, cy] = stack.pop()!;

      if (cx < 0 || cy < 0 || cx >= W || cy >= H) continue;
      if (px[cy * W + cx] !== 0xffffffff) continue;

      px[cy * W + cx] = 0xff000000;

      stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
    }
    ctx.putImageData(img, 0, 0);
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
        {(["pencil", "eraser", "fill"] as const).map((t) => (
          <button
            key={t}
            className={t === tool ? "selected" : ""}
            onClick={() => setTool(t)}
          >
            {t}
          </button>
        ))}

        <button onClick={clear}>clear all</button>
        <button onClick={save}>save</button>
        <span>{status}</span>
      </div>

      <canvas
        ref={canvas}
        width={W}
        height={H}
        onPointerDown={(e) => {
          if (e.button !== 0) return;

          if (tool === "fill") {
            return fill(point(e));
          }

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
