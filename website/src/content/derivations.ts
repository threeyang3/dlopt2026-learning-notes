import type { Element, ElementContent } from "hast";

// The source stays ordinary, readable Markdown. Only consume a complete run
// of numbered steps ending in an example. An unfinished edit stays readable.
function label(node: ElementContent) {
  if (node.type !== "element" || node.tagName !== "p") return;
  const first = node.children[0];
  if (
    first?.type !== "element" ||
    first.tagName !== "strong" ||
    first.children.length !== 1
  )
    return;
  const txt = first.children[0];
  return txt.type === "text" ? txt.value : undefined;
}

function block(
  className: string,
  title: string,
  children: ElementContent[],
): Element {
  return {
    type: "element",
    tagName: "div",
    properties: { className: [className], "data-title": title },
    children,
  };
}

function readProof(items: ElementContent[], start: number, question: string) {
  const parts: Element[] = [];
  for (let i = start + 1; i < items.length; i++) {
    const item = items[i];
    if (item.type !== "element" || /^h[1-6]$|^table$/.test(item.tagName))
      return;
    const lead = label(item);
    if (lead?.startsWith("推导 · ")) return;
    const step = lead?.match(/^第 (\d+) 步 · (.+)$/);
    if (step) {
      if (+step[1] !== parts.length + 1 || item.children.length !== 1) return;
      parts.push(block("step-body", step[2], []));
      continue;
    }
    if (!parts.length) return;
    if (lead === "算例") {
      if (
        parts.length < 2 ||
        parts.some((s) => !s.children.length) ||
        item.children.length < 2
      )
        return;
      const example: Element = {
        ...item,
        properties: { className: ["step-example"] },
      };
      return {
        node: block("proof-walkthrough", question, [...parts, example]),
        end: i,
      };
    }
    parts[parts.length - 1].children.push(
      lead === "代入"
        ? { ...item, properties: { className: ["step-substitution"] } }
        : item,
    );
  }
}

export function groupDerivations(items: ElementContent[]) {
  const result: ElementContent[] = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const marker = label(item)?.match(/^推导 · (.+)$/);
    const proof =
      marker &&
      item.type === "element" &&
      item.children.length === 1 &&
      readProof(items, i, marker[1]);
    if (proof) {
      // Standalone exercises often change the inputs. Save them for after
      // the worked case so a step never asks the reader to switch examples.
      const exercises: Element[] = [];
      for (const part of proof.node.children) {
        if (part.type !== "element") continue;
        for (const figure of part.children) {
          if (figure.type !== "element" || figure.tagName !== "figure")
            continue;
          figure.children = figure.children.filter((child) => {
            if (child.type !== "element" || child.tagName !== "details")
              return true;
            exercises.push(child);
            return false;
          });
        }
      }
      result.push(proof.node, ...exercises);
      i = proof.end;
    } else result.push(item);
  }
  return result;
}
