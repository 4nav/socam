import { useFS } from "../store/fsStore";
import type { WindowState } from "../store/desktopStore";
import { readFile } from "../filesystem/ops";
import "./Notepad.css";

export default function Notepad({ win }: { win: WindowState }) {
  const path = win.props?.path as string[];
  const root = useFS((s) => s.root);
  const res = root ? readFile(root, path) : undefined;

  if (!res?.ok) return <p>Can't open this file.</p>;

  return (
    <textarea
      className="textedit"
      value={res.content}
      spellCheck={false}
      onChange={(e) => useFS.getState().writeFile(path, e.target.value)}
    />
  );
}
