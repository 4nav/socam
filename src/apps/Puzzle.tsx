import { useState } from "react";
import "./Puzzle.css";

const SOLVED = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];

const adjacent = (a: number, b: number) =>
  Math.abs((a % 4) - (b % 4)) +
    Math.abs(Math.floor(a / 4) - Math.floor(b / 4)) ===
  1;

function slide(tiles: number[], i: number) {
  const gap = tiles.indexOf(0);
  if (!adjacent(i, gap)) return tiles;

  const nxt = [...tiles];
  [nxt[i], nxt[gap]] = [nxt[gap], nxt[i]];

  return nxt;
}

const isSolved = (tiles: number[]) => tiles.every((t, i) => t === SOLVED[i]);

function shuffle() {
  let tiles = SOLVED;

  do {
    for (let n = 0; n < 300; n++) {
      const gap = tiles.indexOf(0);
      const moves = SOLVED.map((_, i) => i).filter((i) => adjacent(i, gap));

      tiles = slide(tiles, moves[Math.floor(Math.random() * moves.length)]);
    }
  } while (isSolved(tiles));

  return tiles;
}

export default function Puzzle() {
  const [tiles, setTiles] = useState(shuffle);
  const solved = isSolved(tiles);

  return (
    <div className="puzzle">
      <div className="puzzle-grid">
        {tiles.map((t, i) => (
          <button
            key={t}
            className={t ? "" : "gap"}
            disabled={!t || solved}
            onClick={() => setTiles(slide(tiles, i))}
          >
            {t || ""}
          </button>
        ))}
      </div>
      {solved && <button onClick={() => setTiles(shuffle())}>Shuffle</button>}
    </div>
  );
}
