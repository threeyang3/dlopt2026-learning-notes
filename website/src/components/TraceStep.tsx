import { memo } from "react";
import { MathFormula } from "./Math";
import type { TraceStep } from "../content/traces/schema";
import { TracePlot } from "./TracePlot";
import "../styles/traces.css";

export const TraceText = memo(function TraceText({ text }: { text: string }) {
  return (
    <>
      {text
        .split("$")
        .map((part, i) =>
          i % 2 ? <MathFormula key={i} tex={part} block={false} /> : part,
        )}
    </>
  );
});

export const StepResult = memo(function StepResult({
  step,
}: {
  step: TraceStep;
}) {
  return (
    <figure className="trace-result">
      <div className="trace-plot">
        <TracePlot plot={step.plot} />
      </div>
      <figcaption>
        <div className="trace-calc">
          <TraceText text={step.calc} />
        </div>
        <div className="trace-why">
          <TraceText text={step.why} />
        </div>
      </figcaption>
    </figure>
  );
});
