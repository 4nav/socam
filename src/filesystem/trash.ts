import { useFS } from "../store/fsStore";
import { useDesktop } from "../store/desktopStore";
import { getNode, isFolder } from "./filesystem";

export const TRASH = "Trash";
export const DRAG_TYPE = "application/x-socam-path";

function closeInside(path: string[]) {
  const { windows, close } = useDesktop.getState();

  for (const w of windows) {
    const p = w.props?.path as string[] | undefined;

    if (p && path.every((s, i) => p[i] === s)) close(w.id);
  }
}

export const ensureTrash = () => useFS.getState().mkdir([TRASH]);

export function moveToTrash(path: string[]) {
  if (path[0] === TRASH) return;

  ensureTrash();

  const { root, move } = useFS.getState();
  if (!root) return;

  const name = path[path.length - 1];
  let target = name;

  let n = 1;
  while (getNode(root, [TRASH, target])) {
    target = `${name} ${++n}`;
  }

  if (move(path, [TRASH, target]).ok) closeInside(path);
}

export function emptyTrash() {
  const { root, remove } = useFS.getState();
  const trash = root && getNode(root, [TRASH]);

  if (!trash || !isFolder(trash)) return;

  for (const name of Object.keys(trash.children)) {
    closeInside([TRASH, name]);
    remove([TRASH, name]);
  }
}
