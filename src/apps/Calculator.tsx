import { useState } from "react";
import "./Calculator.css";

const COLS = [16, 59, 101, 144];
const ROWS = [62, 105, 148, 190, 233];

const KEYS: [string, number, number, number?, number?][] = [
  ...[
    "C",
    "E",
    "/",
    "*",
    "7",
    "8",
    "9",
    "-",
    "4",
    "5",
    "6",
    "+",
    "1",
    "2",
    "3",
  ].map((k, i): [string, number, number] => [
    k,
    COLS[i % 4],
    ROWS[Math.floor(i / 4)],
  ]),
  ["=", COLS[3], ROWS[3], 34, 73],
  ["0", COLS[0], ROWS[4], 77],
  [".", COLS[2], ROWS[4]],
];

type State = {
  display: string;
  acc: number;
  op: string;
  fresh: boolean;
};

const INIT: State = {
  display: "0",
  acc: 0,
  op: "",
  fresh: true,
};

function apply(a: number, op: string, b: number) {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  if (op === "/") return a / b;
  return b;
}

function press(s: State, key: string): State {
  if (key === "C") return INIT;
  if (s.display === "Error") return press(INIT, key);

  if (key === "E") {
    if (s.fresh || s.display.includes("e")) return s;
    return { ...s, display: s.display + "e" };
  }

  if (/[0-9.]/.test(key)) {
    const base = s.fresh ? "0" : s.display;

    if (key === "." && /[.e]/.test(base)) return s;

    const display = base === "0" && key !== "." ? key : base + key;

    return {
      ...s,
      display: display.slice(0, 14),
      fresh: false,
    };
  }

  if (s.fresh && s.op && key !== "=") {
    return {
      ...s,
      op: key,
    };
  }

  const res = apply(s.acc, s.op, Number(s.display.replace(/e$/, "")));

  if (!Number.isFinite(res)) {
    return {
      ...INIT,
      display: "Error",
    };
  }

  const val = Number(res.toPrecision(12));

  return {
    display: String(val),
    acc: val,
    op: key === "=" ? "" : key,
    fresh: true,
  };
}

export default function Calculator() {
  const [state, setState] = useState(INIT);

  return (
    <div className="calculator">
      <output>
        {state.display} {state.fresh && state.op}
      </output>

      {KEYS.map(([k, left, top, width = 34, height = 30], i) => (
        <button
          key={i}
          aria-label={k}
          style={{ left, top, width, height }}
          onClick={() => setState((s) => press(s, k))}
        />
      ))}
    </div>
  );
}
