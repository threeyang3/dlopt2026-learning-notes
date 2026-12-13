import { useContext, useState } from "react";
import { flushSync } from "react-dom";
import { lecturePoints, type SectionPoint } from "../content/homework-focus";
import { followReadingLink, openFocusQuestion } from "./HomeworkReadingReturn";
import { ProofMode } from "./ProofMode";
import { TraceText } from "./TraceStep";
import { Icon } from "./Navigation";
import "../styles/homework-focus.css";

export function HomeworkFocus({
  items,
  proof,
}: {
  items: SectionPoint[];
  proof?: string;
}) {
  const { active, reset, steps, diagrams } = useContext(ProofMode);
  const [lastJump, setLastJump] = useState<string>();
  const main = items.filter((item) => item.main).map((item) => item.point);
  const related = items.filter((item) => !item.main);
  const from =
    typeof history !== "undefined" && history.state?.readingTo === location.hash
      ? history.state?.readingFrom
      : undefined;
  const selected =
    main.find((p) => p.id === active) ??
    main.find((p) => p.id === lastJump && active === proof + "-" + p.step) ??
    main.find((p) => p.q.href === from) ??
    main[0];
  const other = selected?.q.readings.find(
    (r) => r.lecture !== selected.lecture,
  );
  const companion =
    other && lecturePoints(other.lecture).find((p) => p.id === selected.id);

  return (
    <>
      {selected && (
        <aside className="hw-spot" aria-label={`作业重点 · ${selected.label}`}>
          {main.map((p) => (
            <span
              key={p.id}
              className="hw-anchor"
              id={p.id}
              aria-hidden="true"
            />
          ))}
          <div className="hw-top">
            <b>
              <Icon name="bookmark" size={16} />
              作业重点
            </b>
            {main.length === 1 ? (
              <strong>{selected.label}</strong>
            ) : (
              <div className="hw-choices">
                {main.map((p) => (
                  <a
                    key={p.id}
                    href={p.href}
                    onClick={followReadingLink}
                    aria-current={p.id === selected.id ? "true" : undefined}
                  >
                    {p.label}
                  </a>
                ))}
              </div>
            )}
            <a
              className="hw-open"
              href={selected.q.href}
              onClick={(e) => openFocusQuestion(e, selected.href)}
            >
              查看习题 <Icon name="arrow" size={15} />
            </a>
          </div>
          <div className="hw-subject">{selected.q.title}</div>
          <dl>
            <dt>必须掌握</dt>
            <dd>
              <TraceText text={selected.must} />
            </dd>
            <dt>解题关键</dt>
            <dd>
              <TraceText text={selected.key} />
              {proof && selected.step && (
                <>
                  {" "}
                  <a
                    className="hw-jump"
                    href={`#lecture/${selected.lecture}/${encodeURIComponent(proof)}-${selected.step}`}
                    onClick={(event) => {
                      if (
                        event.metaKey ||
                        event.ctrlKey ||
                        event.altKey ||
                        event.shiftKey
                      )
                        return;
                      if (steps[proof] !== undefined || diagrams[proof])
                        flushSync(reset);
                      setLastJump(selected.id);
                      followReadingLink(event);
                    }}
                  >
                    看第 {selected.step} 步 <Icon name="down" size={14} />
                  </a>
                </>
              )}
            </dd>
            <dt>易错点</dt>
            <dd>
              <TraceText text={selected.trap} />
            </dd>
          </dl>
          {companion && (
            <div className="hw-companion">
              <a href={companion.href} onClick={followReadingLink}>
                同题 · 第 {companion.lecture} 讲
                <Icon name="right" size={14} />
                {companion.task}
              </a>
            </div>
          )}
        </aside>
      )}
      {!!related.length && (
        <div className="hw-related">
          <span>关联作业</span>
          {related.map(({ point, task }) => (
            <a
              key={point.id}
              href={point.href}
              title={task}
              onClick={followReadingLink}
            >
              {point.label}
              {related.length === 1 && ` · ${task}`}
            </a>
          ))}
        </div>
      )}
    </>
  );
}

export function StepLinks({
  items,
  step,
}: {
  items: SectionPoint[];
  step: number;
}) {
  const matches = items.filter((item) => item.main && item.point.step === step);
  if (!matches.length) return null;
  return (
    <div className="hw-step-links">
      {matches.map(({ point }) => (
        <div key={point.id}>
          <a href={point.href} onClick={followReadingLink}>
            <Icon name="bookmark" size={15} />
            {point.label}
          </a>
          {point.application && <TraceText text={point.application} />}
        </div>
      ))}
    </div>
  );
}
