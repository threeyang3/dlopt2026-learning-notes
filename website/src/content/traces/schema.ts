// A single problem with one illustrated substitution per original proof step.
export type Trace = {
  given: string; // one short setup line, visible even in single-step mode
  steps: TraceStep[];
};

export type TraceStep = {
  calc: string; // concise numerical equation; wrap TeX in $...$, plain text also OK
  why: string; // one sentence: what to read from this figure / carry to the next step
  plot: Diagram;
};

type Item = [label: string, value: number, display?: string];
type Point = [x: number, y: number, label?: string];
export type Diagram =
  | { kind: "bars"; items: Item[]; min?: number; max?: number } // signed, common scale, 2–5 rows
  | { kind: "split"; items: Item[] } // parts of a whole, positive, 2–4 parts
  | { kind: "flow"; nodes: string[]; ops: string[] } // nodes.length 2-4; ops.length = nodes.length - 1, written above arrows
  | {
      kind: "matrix";
      cells: (string | number)[][];
      mark?: number[];
      label?: string;
    } // highlight zero-based row-major indices
  | {
      kind: "line";
      points: Point[];
      mark?: number;
      quadratic?: boolean;
      ref?: number;
      range?: [number, number];
    } // x ascending, dashed horizontal reference
  | { kind: "vectors"; arrows: Point[] } // 2D from origin
  | { kind: "integral"; height: number }
  | {
      kind: "axis";
      points: [value: number, label: string][];
      range?: [number, number];
    }; // 2-4 points on number line, labels include values
export type Traces = Record<string, CaseStudy>;

// The published example and its alternative inputs share one calculation.
export type CaseStudy = Trace & {
  control?: {
    label: string;
    values: number[];
    initial: number;
    at: (value: number) => Trace;
  };
};
export function vary(
  label: string,
  values: number[],
  initial: number,
  at: (value: number) => Trace,
): CaseStudy {
  return { ...at(initial), control: { label, values, initial, at } };
}
