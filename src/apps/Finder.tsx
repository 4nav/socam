import { useFS } from "../store/fsStore";
import { useDesktop, type WindowState } from "../store/desktopStore";
import { getNode, isFolder } from "../filesystem/filesystem";
import "./Finder.css";

export default function Finder({ win }: { win: WindowState }) {
  const root = useFS((s) => s.root);
  const open = useDesktop((s) => s.open);
  const path = (win.props?.path as string[] | undefined) ?? [];
  const node = root && getNode(root, path);

  if (!node || !isFolder(node)) return <p>Nothing here.</p>;

  return (
    <div className="finder">
      {Object.values(node.children).map((child) => (
        <button
          key={child.name}
          onDoubleClick={() => {
            if (isFolder(child)) {
              open("explorer", {
                title: child.name,
                props: {
                  path: [...path, child.name],
                },
              });
            }
          }}
        >
          <i className={isFolder(child) ? "folder" : "file"} />
          {child.name}
        </button>
      ))}
    </div>
  );
}
