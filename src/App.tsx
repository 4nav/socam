import { useDesktop } from "./store/desktopStore";
import Window from "./components/Window/Window";

export default function App() {
  const windows = useDesktop((s) => s.windows);
  const open = useDesktop((s) => s.open);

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
            hello
          </Window>
        ))}
      </main>
    </>
  );
}
