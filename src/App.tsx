import { useDesktop } from "./store/desktopStore";
import Window from "./components/Window/Window";
import { useEffect } from "react";
import { useFS } from "./store/fsStore";
import Finder from "./apps/Finder";
import Notepad from "./apps/Notepad";
import Menu from "./components/Menu";
import Puzzle from "./apps/Puzzle";
import Calculator from "./apps/Calculator";
import Paint from "./apps/Paint";
import { DRAG_TYPE, TRASH, ensureTrash, moveToTrash } from "./filesystem/trash";

export default function App() {
  const windows = useDesktop((s) => s.windows);
  const open = useDesktop((s) => s.open);

  useEffect(() => {
    void useFS.getState().init();
  }, []);

  return (
    <>
      <Menu />
      <main className="desktop">
        <button
          className="icon"
          onDoubleClick={() => open("explorer", { title: "Finder" })}
        >
          <i />
          Finder
        </button>
        <button
          className="icon trash"
          onDoubleClick={() => {
            ensureTrash();
            open("explorer", {
              title: TRASH,
              props: {
                path: [TRASH],
              },
            });
          }}
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes(DRAG_TYPE)) e.preventDefault();
          }}
          onDrop={(e) => {
            e.preventDefault();
            const data = e.dataTransfer.getData(DRAG_TYPE);
            if (data) moveToTrash(JSON.parse(data));
          }}
        >
          <i />
          Trash
        </button>
        {windows.map((w) => (
          <Window key={w.id} win={w}>
            {w.appId === "paint" ? (
              <Paint win={w} />
            ) : w.appId === "calculator" ? (
              <Calculator />
            ) : w.appId === "puzzle" ? (
              <Puzzle />
            ) : w.appId === "notepad" ? (
              <Notepad win={w} />
            ) : (
              <Finder win={w} />
            )}
          </Window>
        ))}
      </main>
    </>
  );
}
