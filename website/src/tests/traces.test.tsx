import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { traces } from "../content/traces";
import { lemma } from "../content/traces/gradient";
import type { Diagram } from "../content/traces/schema";
import { StepResult, TraceText } from "../components/TraceStep";

function checkPlot(plot: Diagram) {
  switch (plot.kind) {
    case "matrix":
      expect(
        plot.cells.every((row) => row.length === plot.cells[0].length),
      ).toBe(true);
      for (const i of plot.mark ?? [])
        expect(plot.cells.flat()[i]).toBeDefined();
      break;
    case "flow":
      expect(plot.nodes.length).toBe(plot.ops.length + 1);
      break;
    case "split":
      expect(plot.items.every(([, v]) => v >= 0)).toBe(true);
      expect(plot.items.some(([, v]) => v > 0)).toBe(true);
      break;
    case "line":
      expect(
        plot.points.every(([x], i) => i === 0 || x > plot.points[i - 1][0]),
      ).toBe(true);
      if (plot.mark !== undefined) expect(plot.points[plot.mark]).toBeDefined();
      if (plot.quadratic) {
        expect(plot.points).toHaveLength(3);
        expect(plot.points[1][0] * 2).toBeCloseTo(
          plot.points[0][0] + plot.points[2][0],
        );
      }
      break;
  }
}

describe("讲义图解与代入计算", () => {
  for (const [title, study] of Object.entries(traces)) {
    it(title + " 每种输入都能沿用同一组步骤", () => {
      const { control } = study;
      if (control) {
        expect(control.values).toContain(control.initial);
        expect(new Set(control.values).size).toBe(control.values.length);
        expect(control.at(control.initial)).toEqual({
          given: study.given,
          steps: study.steps,
        });
      }
      for (const example of control
        ? control.values.map(control.at)
        : [study]) {
        expect(example.given).toBeTruthy();
        expect(example.steps).toHaveLength(study.steps.length);
        if (example.given !== study.given) {
          example.steps.forEach((step, i) => {
            expect(step.calc).not.toEqual(study.steps[i].calc);
            expect(step.plot).not.toEqual(study.steps[i].plot);
          });
        }
        for (const step of example.steps) {
          for (const s of [step.calc, step.why, example.given]) {
            expect(s.trim().length).toBeGreaterThan(0);
            expect(s.split("$").length % 2, s).toBe(1);
          }
          checkPlot(step.plot);
        }
        const html = renderToStaticMarkup(
          <>
            <TraceText text={example.given} />
            {example.steps.map((step, i) => (
              <StepResult key={i} step={step} />
            ))}
          </>,
        );
        expect(html).not.toMatch(/NaN|Infinity|undefined|katex-error/);
      }
    });
  }
  it("下降引理的净变化、梯度误差、积分面积与最终下降量相符", () => {
    const choice = traces[lemma].control!;
    for (const g of choice.values) {
      const [path, diff, area, total] = choice.at(g).steps.map((s) => s.plot);
      const end = 2 * (1 - g) ** 2;
      const predicted = 4 * g;
      const actual = 2 - end;
      const error = predicted - actual;
      expect(path).toMatchObject({
        kind: "line",
        points: [
          [0, 2],
          [0.5, (2 - g) ** 2 / 2],
          [1, end],
        ],
      });
      expect(diff).toMatchObject({
        kind: "bars",
        items: [
          ["起点预测", -predicted],
          ["实际变化", -actual],
          ["误差 R", error],
        ],
      });
      expect(area).toEqual({ kind: "integral", height: 2 * error });
      expect(total).toMatchObject({
        kind: "split",
        items: [
          ["实际下降", actual],
          ["误差", error],
        ],
      });
    }
  });
});
