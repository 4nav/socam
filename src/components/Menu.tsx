import { useState } from "react";
import { useDesktop } from "../store/desktopStore";
import { useFS } from "../store/fsStore";
import { getNode } from "../filesystem/filesystem";
import "./Menu.css";
import { emptyTrash } from "../filesystem/trash";

function create(kind: "mkdir" | "touch", name: string) {
  const { windows, focusedId } = useDesktop.getState();
  const front = windows.find((w) => w.id === focusedId);
  const dir =
    front?.appId === "explorer" ? ((front.props?.path as string[]) ?? []) : [];

  const { root, [kind]: make } = useFS.getState();
  if (!root) return;

  let n = 1;
  let path = [...dir, name];

  while (getNode(root, path)) path = [...dir, `${name} ${++n}`];
  make(path);
}

const withFront = (fn: (id: string) => void) => () => {
  const id = useDesktop.getState().focusedId;
  if (id) fn(id);
};

function copy() {
  const el = document.activeElement;

  const text =
    el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement
      ? el.value.slice(el.selectionStart ?? 0, el.selectionEnd ?? 0)
      : (window.getSelection()?.toString() ?? "");

  if (text) {
    navigator.clipboard.writeText(text).catch(console.error);
  }
}

function selectAll() {
  const el = document.activeElement;

  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    el.select();
  } else if (el instanceof HTMLElement && el.isContentEditable) {
    const range = document.createRange();
    range.selectNodeContents(el);

    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  }
}

const MENUS: Record<string, [string, () => void][]> = {
  Apple: [
    [
      "MacPaint",
      () =>
        useDesktop.getState().open("paint", {
          title: "MacPaint",
          bounds: {
            width: 440,
            height: 350,
          },
        }),
    ],
    [
      "Calculator",
      () =>
        useDesktop.getState().open("calculator", {
          title: "Calculator",
          bounds: {
            width: 200,
            height: 306,
          },
        }),
    ],
    [
      "Puzzle",
      () =>
        useDesktop.getState().open("puzzle", {
          title: "Puzzle",
          bounds: {
            width: 240,
            height: 260,
          },
        }),
    ],
  ],

  File: [
    ["New Folder", () => create("mkdir", "untitled folder")],
    ["New Text File", () => create("touch", "untitled")],
    ["Close Window", withFront((id) => useDesktop.getState().close(id))],
  ],

  Edit: [
    ["Undo", () => document.execCommand("undo")],
    ["Cut", () => document.execCommand("cut")],
    ["Copy", copy],
    ["Select All", selectAll],
  ],

  View: [
    [
      "Zoom Window",
      withFront((id) => useDesktop.getState().toggleMaximize(id)),
    ],
    [
      "Close All",
      () => {
        const { windows, close } = useDesktop.getState();
        windows.forEach((w) => close(w.id));
      },
    ],
  ],
  Special: [
    ["Restart", () => location.reload()],
    ["Empty Trash", emptyTrash],
  ],
};

export default function Menu() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  return (
    <header className="menubar" onMouseDown={(e) => e.preventDefault()}>
      {Object.entries(MENUS).map(([title, items]) => (
        <div key={title} className="menu">
          <button
            className={openMenu === title ? "open" : ""}
            onClick={() => setOpenMenu(openMenu === title ? null : title)}
          >
            {title === "Apple" ? (
              <img src="/apple-logo.png" alt="Apple menu" className="apple" />
            ) : (
              title
            )}
          </button>
          {openMenu === title && (
            <ul>
              {items.map(([label, run]) => (
                <li key={label}>
                  <button
                    onClick={() => {
                      run();
                      setOpenMenu(null);
                    }}
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
      {openMenu && (
        <div className="menu-backdrop" onClick={() => setOpenMenu(null)} />
      )}
    </header>
  );
}
