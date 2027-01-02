import type { PointerEvent as RPointerEvent, ReactNode } from "react";
import { useDesktop, type WindowState } from "../../store/desktopStore";
import "./Window.css";

const MIN_W = 220;
const MIN_H = 140;
const DIRS = ["n", "s", "e", "w", "ne", "nw", "se", "sw"] as const;

function track(e: RPointerEvent, onMove: (dx: number, dy: number) => void) {
  const el = e.currentTarget as HTMLElement;
  el.setPointerCapture(e.pointerId);
  const sx = e.clientX;
  const sy = e.clientY;

  const move = (ev: PointerEvent) => onMove(ev.clientX - sx, ev.clientY - sy);
  const up = () => {
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerup", up);
  };
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", up);
}

export default function Window({
  win,
  children,
}: {
  win: WindowState;
  children: ReactNode;
}) {
  const active = useDesktop((s) => s.focusedId === win.id);
  const accessory = win.appId === "calculator";
  const { focus, close, toggleMaximize, setBounds } = useDesktop.getState();

  const startDrag = (e: RPointerEvent) => {
    if (win.maximized) return;
    const { x, y } = win;
    track(e, (dx, dy) =>
      setBounds(win.id, { x: x + dx, y: Math.max(0, y + dy) }),
    );
  };

  const startResize = (dir: string) => (e: RPointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const { x, y, width, height } = win;
    track(e, (dx, dy) => {
      let nx = x,
        ny = y,
        nw = width,
        nh = height;
      if (dir.includes("e")) nw = Math.max(MIN_W, width + dx);
      if (dir.includes("s")) nh = Math.max(MIN_H, height + dy);
      if (dir.includes("w")) {
        nw = Math.max(MIN_W, width - dx);
        nx = x + (width - nw);
      }
      if (dir.includes("n")) {
        nh = Math.max(MIN_H, height - dy);
        ny = y + (height - nh);
      }
      setBounds(win.id, { x: nx, y: ny, width: nw, height: nh });
    });
  };

  const style = win.maximized
    ? { zIndex: win.z }
    : {
        left: win.x,
        top: win.y,
        width: win.width,
        height: win.height,
        zIndex: win.z,
      };

  const cls = [
    "window",
    accessory && "accessory",
    active && "active",
    win.maximized && "maximized",
    win.minimized && "minimized",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={cls}
      style={style}
      onPointerDownCapture={() => focus(win.id)}
    >
      <div
        className="window-titlebar"
        onPointerDown={startDrag}
        onDoubleClick={() => !accessory && toggleMaximize(win.id)}
      >
        <button
          className="close"
          aria-label="Close"
          onPointerDown={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          onClick={() => close(win.id)}
        />
        <span className="window-title">{win.title}</span>
      </div>

      <div className="window-body">{children}</div>

      {!win.maximized &&
        !accessory &&
        DIRS.map((d) => (
          <div
            key={d}
            className={`resize resize-${d}`}
            onPointerDown={startResize(d)}
          ></div>
        ))}
    </div>
  );
}
