import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { Components } from "react-markdown";

function DisplayMath({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const hintId = useId();
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWide(el.scrollWidth > el.clientWidth + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [children]);
  return (
    <span className="note-equation">
      <span
        className="katex-display"
        ref={ref}
        tabIndex={wide ? 0 : undefined}
        role={wide ? "region" : undefined}
        aria-label={wide ? "可横向滚动的公式" : undefined}
        aria-describedby={wide ? hintId : undefined}
        onKeyDown={(event) => {
          if (
            !wide ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey
          )
            return;
          const el = event.currentTarget;
          const step = Math.max(48, el.clientWidth * 0.75);
          const offsets: Record<string, number> = {
            ArrowLeft: el.scrollLeft - step,
            ArrowRight: el.scrollLeft + step,
            Home: 0,
            End: el.scrollWidth,
          };
          if (!Object.prototype.hasOwnProperty.call(offsets, event.key)) return;
          event.preventDefault();
          el.scrollLeft = offsets[event.key];
        }}
      >
        {children}
      </span>
      {wide && (
        <span className="note-equation-hint" id={hintId}>
          左右滑动查看完整公式，也可使用 ← → 键
        </span>
      )}
    </span>
  );
}

export const noteMathSpan: Components["span"] = ({
  node: _node,
  children,
  ...props
}) =>
  props.className === "katex-display" ? (
    <DisplayMath>{children}</DisplayMath>
  ) : (
    <span {...props}>{children}</span>
  );
