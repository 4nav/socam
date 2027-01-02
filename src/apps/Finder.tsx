import { useFS } from "../store/fsStore";
import { useDesktop, type WindowState } from "../store/desktopStore";
import { getNode, isFolder } from "../filesystem/filesystem";
import "./Finder.css";
import { DRAG_TYPE, TRASH } from "../filesystem/trash";
import { getKind } from "../filesystem/fileTypes";

export default function Finder({ win }: { win: WindowState }) {
  const root = useFS((s) => s.root);
  const open = useDesktop((s) => s.open);
  const path = (win.props?.path as string[] | undefined) ?? [];
  const node = root && getNode(root, path);

  if (!node || !isFolder(node)) return <p>Nothing here.</p>;

  return (
    <div className="finder">
      {Object.values(node.children)
        .filter((child) => path.length > 0 || child.name !== TRASH)
        .map((child) => (
          <button
            draggable
            key={child.name}
            onDragStart={(e) =>
              e.dataTransfer.setData(
                DRAG_TYPE,
                JSON.stringify([...path, child.name]),
              )
            }
            onDoubleClick={() => {
              const kind = getKind(child);

              const app =
                kind === "folder"
                  ? "explorer"
                  : kind === "image"
                    ? "paint"
                    : "notepad";

              open(app, {
                title: child.name,
                props: {
                  path: [...path, child.name],
                },
              });
            }}
          >
            <i className={isFolder(child) ? "folder" : "file"} />
            {child.name}
          </button>
        ))}
    </div>
  );
}
