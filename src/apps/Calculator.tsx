import { useState } from "react";
import "./Calculator.css";

const KEYS = [
  "C",
  "E",
  "=",
  "*",
  "7",
  "8",
  "9",
  "/",
  "4",
  "5",
  "6",
  "-",
  "1",
  "2",
  "3",
  "+",
  "0",
  ".",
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
    return {
      ...s,
      display: s.display + "e",
    };
  }

  if (/[0-9]/.test(key)) {
    const base = s.fresh ? "0" : s.display;

    if (key === "." && base.includes(".")) return s;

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

  const res = apply(s.acc, s.op, Number(s.display));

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
      <output>{state.display}</output>

      {KEYS.map((k) => (
        <button key={k} onClick={() => setState((s) => press(s, k))}>
          {k}
        </button>
      ))}
    </div>
  );
}
