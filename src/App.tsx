import { useDesktop } from "./store/desktopStore";
import Window from "./components/Window/Window";
import { useEffect } from "react";
import { useFS } from "./store/fsStore";
import Finder from "./apps/Finder";

export default function App() {
  const windows = useDesktop((s) => s.windows);
  const open = useDesktop((s) => s.open);

  useEffect(() => {
    void useFS.getState().init();
  }, []);

  return (
    <>
      <header className="menubar">
        <img src="/apple-logo.png" alt="Apple menu" className="apple" />
        <span>File</span>
        <span>Edit</span>
        <span>View</span>
        <span>Special</span>
      </header>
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
            <Finder win={w} />
          </Window>
        ))}
      </main>
    </>
  );
}
