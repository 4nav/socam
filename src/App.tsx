import { useDesktop } from "./store/desktopStore";
import Window from "./components/Window/Window";
import { useEffect } from "react";
import { useFS } from "./store/fsStore";
import Finder from "./apps/Finder";
import Notepad from "./apps/Notepad";
import Menu from "./components/Menu";
import Puzzle from "./apps/Puzzle";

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
        {windows.map((w) => (
          <Window key={w.id} win={w}>
            {w.appId === "puzzle" ? (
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
