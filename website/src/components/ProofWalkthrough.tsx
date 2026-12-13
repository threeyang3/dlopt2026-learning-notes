import { ProofMode, proofId } from "./ProofMode";
import type { SectionPoint } from "../content/homework-focus";
import { HomeworkFocus, StepLinks } from "./HomeworkFocus";
import { Children, useContext, useId, useState, type ReactNode } from "react";
import { Icon } from "./Navigation";
import { proofFigures } from "./ProofFigures";
import { traces } from "../content/traces";
import { StepResult, TraceText } from "./TraceStep";
import "../styles/derivations.css";

export function ProofWalkthrough({
  question,
  focus,
  children,
}: {
  question: string;
  focus?: SectionPoint[];
  children: ReactNode;
}) {
  const { active, steps, select, diagrams, toggleDiagrams } =
    useContext(ProofMode);

  const anchor = proofId(question);
  const current = steps[anchor];
  const setCurrent = (step: number | undefined) => select(anchor, step);
  const id = useId();
  const list = Children.toArray(children);
  const example = list.pop();
  const count = list.length;
  const all = current === undefined;
  const figure = proofFigures[question];
  const original = traces[question];
  const control = original?.control;
  const [chosen, setChosen] = useState(control?.initial);
  const changed = control && chosen !== undefined && chosen !== control.initial;
  const data = changed ? control.at(chosen) : original;
  const trace = data?.steps.length === count ? data : undefined;
  const compact = !!trace && !!diagrams[anchor];
  return (
    <div
      id={anchor}
      className="proof-walkthrough"
      data-diagrams={compact || undefined}
      data-variant={changed || undefined}
      role="group"
      aria-labelledby={id}
    >
      <div className="proof-heading">
        <div id={id} className="proof-question">
          {question}
        </div>
        <button
          type="button"
          className="proof-mode"
          aria-pressed={!all}
          onClick={() => setCurrent(all ? 0 : undefined)}
        >
          <Icon name={all ? "book" : "map"} size={16} />
          {all ? "逐步看" : "看全部"}
        </button>
      </div>
      {focus && <HomeworkFocus items={focus} proof={anchor} />}
      {trace && (
        <div className="trace-setup">
          <div className="trace-given">
            <span>
              <b>跟算</b> <TraceText text={trace.given} />
            </span>
            <button
              className="trace-toggle"
              type="button"
              aria-pressed={compact}
              onClick={() => toggleDiagrams(anchor)}
            >
              <Icon name={compact ? "book" : "map"} size={15} />
              {compact ? "显示全文" : "只看图解"}
            </button>
          </div>
          {control && (
            <div
              className="trace-options"
              role="group"
              aria-label={control.label}
            >
              {control.label}
              <div className="trace-choices">
                {control.values.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={value === chosen}
                    onClick={() => setChosen(value)}
                  >
                    {value}
                  </button>
                ))}
                <button
                  disabled={!changed}
                  type="button"
                  aria-label="恢复原例"
                  title="恢复原例"
                  className="trace-restore"
                  onClick={() => setChosen(control.initial)}
                >
                  <Icon name="reset" size={15} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      {!all && (
        <div className="proof-controls">
          <button
            type="button"
            disabled={!current}
            onClick={() => setCurrent(current - 1)}
          >
            <Icon name="right" size={15} />
            上一步
          </button>
          <span role="status">
            第 {current + 1} / {count} 步
          </span>
          <button
            type="button"
            disabled={current === count - 1}
            onClick={() => setCurrent(current + 1)}
          >
            下一步
            <Icon name="right" size={15} />
          </button>
        </div>
      )}
      {trace && !all && current > 0 && (
        <div className="trace-previous">
          <b>上一步算得</b> <TraceText text={trace.steps[current - 1].calc} />
        </div>
      )}
      <ol className="proof-steps" role="list">
        {list.map((part, i) => (
          <li
            id={anchor + "-" + (i + 1)}
            className="proof-line"
            data-current={
              all && active === anchor + "-" + (i + 1) ? true : undefined
            }
            key={i}
            hidden={!all && current !== i}
          >
            <span className="step-index" aria-hidden="true">
              {i + 1}
            </span>
            {part}
            {trace &&
              all &&
              !compact &&
              i > 0 &&
              active === anchor + "-" + (i + 1) && (
                <div className="trace-recall">
                  <button
                    type="button"
                    onClick={() =>
                      document
                        .getElementById(anchor)
                        ?.scrollIntoView({ block: "start" })
                    }
                  >
                    从头跟算
                  </button>
                  <TraceText text={trace.given} />
                </div>
              )}
            {trace && <StepResult step={trace.steps[i]} />}
            {focus && <StepLinks items={focus} step={i + 1} />}
            {figure && i + 1 === (figure.step ?? count) && (
              <figure className="proof-figure">
                <figure.Graphic value={chosen} onChange={setChosen} />
                <figcaption>{figure.caption}</figcaption>
              </figure>
            )}
          </li>
        ))}
      </ol>
      {(all || current === count - 1) && !compact && !changed && example}
    </div>
  );
}
