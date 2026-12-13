import type { Root, Element, ElementContent } from "hast";
import type { NoteHeading } from "./heading-slug";
import { groupDerivations } from "./derivations";
import { sectionPoints } from "./homework-focus";
import { takeaway } from "./takeaways";

// Match the original TeX, not the ordinal number of an equation. Adding a step
// to a derivation must never silently move a label to another formula.
const tex = String.raw;
type Calculation = [prompt: string, firstStep: string, conclusion: string];
type KeyFormula = [prefix: string, label: string, example?: Calculation];
export const keyFormulas: Record<number, KeyFormula[]> = {
  0: [
    [tex`e_i=Eo_i`, "独热向量选取嵌入列"],
    [
      tex`\widehat p(w\mid c_t)`,
      "按上下文计数估计概率",
      [
        "「今天」后面有 3 次「下雨」、2 次「晴天」、5 次其他词。「下雨」的概率是多少？",
        "把所有后继词都算入分母，共 3 + 2 + 5 = 10 次。",
        "其中 3 次是「下雨」，所以概率为 3 / 10 = 30%。",
      ],
    ],
  ],
  1: [
    [
      tex`\ell(p,q)=-`,
      "单个样本的交叉熵",
      [
        "真实标签是猫。猫的预测概率从 20% 提到 80%，损失减少多少？",
        "独热标签只保留猫这一项。调整前的损失为 −ln(0.2) ≈ 1.609。",
        "调整后为 −ln(0.8) ≈ 0.223。两次相差 ln(4) ≈ 1.386。",
      ],
    ],
    [tex`\min_x\quad F(x)=`, "训练目标 · 最小化平均损失"],
  ],
  2: [
    [
      tex`f(y)\approx f(x)+`,
      "二阶近似 · 梯度与曲率",
      [
        "对 f(x) = x²，从 2 走到 2.1，只看一阶项会少算多少？",
        "起点函数值为 4，导数为 4。沿正方向走 0.1，一阶近似得到 4.4。",
        "二阶导数为 2，补上 ½ × 2 × 0.1² = 0.01，恰好得到 4.41。",
      ],
    ],
    [tex`A'=P^{-1}AP`, "换基后的矩阵表示"],
  ],
  3: [
    [tex`J_{f\circ g}(x)=`, "复合映射的链式法则"],
    [
      tex`J_{\mathrm{softmax}}(s)=`,
      "Softmax 的雅可比矩阵",
      [
        "两类概率分别是 0.8 和 0.2。只提高第一个分数，两类概率怎样变化？",
        "看雅可比矩阵的第一列。第一项为 0.8 − 0.8² = 0.16，第二项为 −0.2 × 0.8 = −0.16。",
        "分数增加 0.01 时，一阶近似下第一类概率增加 0.0016，第二类等量减少，总和仍为 1。",
      ],
    ],
  ],
  4: [
    [tex`P(A\cap B)=P(A)P(B)`, "事件独立的判据"],
    [
      tex`P(A_i\mid B)`,
      "贝叶斯公式",
      [
        "等概率选甲袋或乙袋抽一球。红球占比分别为 80% 和 20%。抽到红球后，选中甲袋的概率是多少？",
        "选甲且抽到红球的概率是 0.5 × 0.8 = 0.4。选乙且抽到红球的概率是 0.5 × 0.2 = 0.1。",
        "在全部红球事件中，来自甲袋的比例是 0.4 / (0.4 + 0.1) = 80%。",
      ],
    ],
  ],
  5: [
    [tex`\mu I\preceq H_f(x)`, "强凸与光滑给出的曲率界"],
    [
      tex`x_{k+1}=x_k-\gamma\nabla f(x_k).`,
      "梯度下降更新式",
      [
        "对 f(x) = x²/2，从 4 出发，步长取 1.5。两步后会在哪里？",
        "梯度等于 x。第一步得到 4 − 1.5 × 4 = −2，越过最低点。",
        "第二步得到 −2 − 1.5 × (−2) = 1。两次都跨过了零点，距离却从 4 缩到 1。",
      ],
    ],
  ],
  6: [
    [tex`\mathbb E[g_k\mid\mathcal F_k]`, "随机梯度的条件假设"],
    [
      tex`x_{k+1}=x_k-\gamma_k g_k`,
      "随机梯度下降更新式",
      [
        "当前参数为 2，步长为 0.1。两个样本的梯度为 6 和 −2，用这批样本更新一次会得到什么？",
        "取平均得到小批量梯度 (6 − 2) / 2 = 2。",
        "参数变成 2 − 0.1 × 2 = 1.8。若只抽到第二个样本，参数反而会升到 2.2。",
      ],
    ],
  ],
  7: [
    [
      tex`c=\sum_i\alpha_i h_i`,
      "按注意力权重汇总信息",
      [
        "两个位置的分数为 0 和 ln 3，对应的值为 2 和 10。输出是多少？",
        "分数取指数得到 1 和 3，除以总和 4 得到权重 ¼ 和 ¾。",
        "加权后得到 ¼ × 2 + ¾ × 10 = 8。权重大的第二个位置把输出拉向了 10。",
      ],
    ],
    [tex`\mathrm{Attn}(Q,K,V)`, "缩放点积注意力"],
  ],
  8: [
    [tex`P_{\text{body}}`, "Transformer 主体参数量"],
    [
      tex`\ell_j=e^`,
      "分块更新归一化因子",
      [
        "第一块只有分数 0，第二块只有 ln 2。读完两块后，归一化因子是多少？",
        "第一块的最大值为 0，归一化因子为 1。新的最大值变为 ln 2，旧项要乘 exp(0 − ln 2) = ½。",
        "新项贡献 exp(ln 2 − ln 2) = 1，合计 1.5。两个位置最终的权重为 ⅓ 和 ⅔。",
      ],
    ],
  ],
  9: [
    [tex`\text{Memory}=`, "训练显存的组成"],
    [
      tex`\widehat V_{ij}\approx`,
      "用行列统计量近似二阶矩",
      [
        "两行的均值是 2 和 6，两列的均值是 3 和 5。怎样估计第 2 行第 1 列？",
        "行均值的平均为 (2 + 6) / 2 = 4，恰好也是两列均值的平均。",
        "取第 2 行的 6 和第 1 列的 3，估计值为 6 × 3 / 4 = 4.5。",
      ],
    ],
  ],
  10: [
    [tex`\nabla_z f=P^\top`, "子空间中的梯度"],
    [
      tex`\widehat g=\frac dr`,
      "对随机投影做尺度修正",
      [
        "梯度为 (2, 6)，等概率保留一个坐标。为什么要把留下的分量乘 2？",
        "两个可能的投影为 (2, 0) 和 (0, 6)，它们的平均为 (1, 3)，仅有原梯度的一半。",
        "这里 d = 2，r = 1。乘 2 后得到 (4, 0) 或 (0, 12)，平均正好回到 (2, 6)。",
      ],
    ],
  ],
  11: [
    [
      tex`\hat g_i(x)=`,
      "沿坐标做前向差分",
      [
        "对 f(x) = x²，在 x = 2 取步长 0.1，前向差分与真实导数相差多少？",
        "两次查询得到 4 和 4.41。除以步长，差分估计为 (4.41 − 4) / 0.1 = 4.1。",
        "真实导数是 2 × 2 = 4，差了 0.1。把步长减半，精确算术下误差也减半。",
      ],
    ],
    [tex`\nabla f_\tau(x)`, "球体平滑目标的梯度"],
  ],
  12: [
    [
      tex`\bar g_k=\frac1n`,
      "同步数据并行的平均梯度",
      [
        "两张卡从参数 5 出发，梯度分别为 2 和 6。步长取 0.25，同步后两张卡各是多少？",
        "两张卡共享同一个平均梯度 (2 + 6) / 2 = 4。",
        "每张卡都执行 5 − 0.25 × 4 = 4。只用各自梯度更新则分别得到 4.5 和 3.5。",
      ],
    ],
    [tex`X_{k+1}=(X_k-\gamma G_k)W`, "先局部更新，再混合参数"],
  ],
  13: [
    [tex`\text{value}=(-1)`, "正规浮点数的数值"],
    [
      tex`L_{\text{scaled}}=`,
      "损失缩放与梯度缩放",
      [
        "梯度为 2⁻²⁶，缩放倍数取 4096。如何让它通过 FP16 计算并在更新前还原？",
        "2⁻²⁶ 小于 FP16 的最小正次正规数 2⁻²⁴。先把损失乘 2¹²，梯度随之放大为 2⁻¹⁴，正好是 FP16 最小的正正规数。",
        "在 FP32 中除以 2¹²，得到原值 2⁻²⁶。如果等梯度已经舍入到零再乘倍数，就来不及了。",
      ],
    ],
  ],
  14: [
    [
      "W'=W_0+",
      "LoRA 的低秩增量",
      [
        "给一个 8 × 6 的权重矩阵加秩为 2 的 LoRA 分支，只训练两个因子，要更新多少个数？",
        "B 的形状是 8 × 2，A 的形状是 2 × 6。相乘后仍得到 8 × 6 的增量。",
        "两个因子共有 16 + 12 = 28 个参数，比直接训练原矩阵的 48 个参数少了 20 个。",
      ],
    ],
    [tex`\text{KV bytes}`, "键值缓存占用"],
  ],
};

function element(
  tagName: string,
  className: string,
  children: ElementContent[] = [],
): Element {
  return {
    type: "element",
    tagName,
    properties: { className: [className] },
    children,
  };
}
function text(value: string): ElementContent {
  return { type: "text", value };
}

const sectionKinds: Record<string, string> = {
  学习目标: "objectives",
  自测: "self-test",
  仅作了解: "optional",
  资料定位: "references",
  常见误解: "pitfalls",
  公式速查: "reference-sheet",
};

// Only wrap between complete, comma-separated statements the author
// explicitly spaced apart. Keep alignments, matrices and paired delimiters intact.
function equationLayout(node: Element, source: string) {
  const parts = source.trim().split(/(?<=,)\s*\\qquad\b\s*/);
  if (
    parts.length < 2 ||
    parts.some(
      (p) =>
        !p ||
        /\\(?:left|right|begin|end)\b/.test(p) ||
        p.split("{").length !== p.split("}").length,
    )
  )
    return node;
  return element(
    "div",
    "parallel-equations",
    parts.map((part) =>
      element("pre", "math-part", [
        element("code", "math-display", [text(part)]),
      ]),
    ),
  );
}

// Work on the single parsed document. Headings keep their source positions,
// so all search, problem-set and cross-lecture links retain the same IDs.
export function readingLayout(
  headings: NoteHeading[],
  lecture: number,
  primary?: number,
) {
  const lookup = new Map(headings.map((h) => [h.line, h]));
  return () => (tree: Root) => {
    const metadata = element("details", "note-metadata", [
      element("summary", "meta-label", [text("课程定位与配套文件")]),
    ]);
    const result: Element[] = [];
    let group = metadata;
    for (const node of tree.children) {
      if (node.type !== "element" || node.tagName === "h1") continue;
      const h = lookup.get(node.position?.start.line ?? -1);
      if (node.tagName === "h2" && h) {
        const point = takeaway(lecture, h);
        const kind = sectionKinds[h.title] ?? "lesson-part";
        group = element("section", kind, [node]);
        if (primary && h.title.startsWith(primary + ". "))
          group.properties["data-primary"] = "true";
        if (point)
          group.children.push(element("div", "section-point", [text(point)]));
        result.push(group);
        continue;
      }
      if (node.tagName === "pre") {
        const code = node.children[0];
        const source =
          code?.type === "element" &&
          code.tagName === "code" &&
          Array.isArray(code.properties.className) &&
          code.properties.className.includes("math-display")
            ? code.children[0]
            : null;
        if (source?.type === "text") {
          const equation = equationLayout(node, source.value);
          const formula = keyFormulas[lecture]?.find(([prefix]) =>
            source.value.trim().startsWith(prefix),
          );
          if (formula) {
            const [, label, example] = formula;
            const content: ElementContent[] = [
              element("figcaption", "formula-label", [text(label)]),
              equation,
            ];
            if (example) {
              const [prompt, ...steps] = example;
              content.push(
                element("details", "worked-example", [
                  element("summary", "example-prompt", [
                    text("试算 · " + prompt),
                  ]),
                  element(
                    "ol",
                    "example-steps",
                    steps.map((step) =>
                      element("li", "example-step", [text(step)]),
                    ),
                  ),
                ]),
              );
            }
            group.children.push(element("figure", "focus-formula", content));
          } else group.children.push(equation);
          continue;
        }
      }
      if (node.tagName === "p") {
        const first = node.children[0];
        if (
          first?.type === "element" &&
          first.tagName === "strong" &&
          first.children[0]?.type === "text"
        ) {
          const lead = first.children[0].value;
          if (
            /^(掌握边界|边界|重要边界|风险|适用边界|勘误|编码版本)/.test(lead)
          )
            node.properties.className = ["reading-caution"];
          else if (
            /^(核心掌握|熟悉|了解|课件主线|推导补充|实现补充)/.test(lead)
          )
            first.properties.className = ["study-level"];
        }
      }
      group.children.push(node);
    }
    for (const group of result) {
      const content = groupDerivations(group.children);
      // Bind a numbered hint to the proof in this section only. Other
      // references belong beside the heading, just below its takeaway.
      for (let i = 0; i < content.length; i++) {
        const node = content[i];
        if (node.type !== "element" || !/^h[2-6]$/.test(node.tagName)) continue;
        const heading = lookup.get(node.position?.start.line ?? -1);
        if (!heading) continue;
        const items = sectionPoints(lecture, heading.id);
        if (!items) continue;
        let target: Element | undefined;
        if (items.some(({ main, point }) => main && point.step)) {
          for (let j = i + 1; j < content.length; j++) {
            const next = content[j];
            if (next.type !== "element") continue;
            if (/^h[2-6]$/.test(next.tagName)) break;
            if (next.properties.className?.toString() === "proof-walkthrough") {
              target = next;
              break;
            }
          }
        }
        if (!target) {
          const next = content[i + 1];
          const takeaway =
            next?.type === "element" &&
            next.properties.className?.toString() === "section-point";
          target = element("div", "homework-slot");
          content.splice(i + (takeaway ? 2 : 1), 0, target);
        }
        target.properties["data-focus"] = heading.id;
      }
      group.children = content;
    }
    if (metadata.children.length > 1) result.push(metadata);
    tree.children = result;
  };
}
