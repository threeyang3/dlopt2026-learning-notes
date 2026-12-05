import { useState } from "react";
import { course, labNames } from "../content/course";
import { guides, nextLesson, practiceHref, stages } from "../content/path";
import { headingSlug } from "../content/heading-slug";
import { SupplementCatalog } from "./Supplements";
import { Slider } from "./Controls";

type Lecture = (typeof course)[number];
const title = (l: Lecture) => l.title.replace(/^第\s*\d+\s*讲[：:]\s*/, "");
const lessonHref = (id: number) => "#lecture/" + id;
const checkHref = (id: number) => lessonHref(id) + "/checkpoint";

function Resume({ done }: { done: number[] }) {
  const next = nextLesson(done);
  return (
    <div className="resume">
      <p>
        本机已掌握 {done.length} / {course.length} 讲
      </p>
      {next ? (
        <a className="button primary" href={lessonHref(next.id)}>
          {done.length ? "继续第 " + next.id + " 讲" : "从第 1 讲开始"}
        </a>
      ) : (
        <a className="button primary" href="#review">
          进入结课练习
        </a>
      )}
    </div>
  );
}

export function FirstFit() {
  const [w, setW] = useState(0);
  const loss = (prediction: number) => (prediction - 2) ** 2 / 2;
  const px = (v: number) => 35 + 50 * (v + 1);
  const py = (v: number) => 133 - 23 * v;
  const points = Array.from({ length: 61 }, (_, i) => {
    const x = -1 + i / 10;
    return [px(x), py(loss(x))].join(",");
  }).join(" ");
  return (
    <div className="first-fit" id="first-fit">
      <h2>把预测调到目标值</h2>
      <p>
        样本的标签是 2。这个模型总是预测 w，损失等于预测与标签之差的平方除以 2。
      </p>
      <svg
        viewBox="0 0 375 164"
        role="img"
        aria-label={`预测为 ${w}，损失为 ${loss(w)}。曲线最低点是预测 2、损失 0。`}
      >
        <path d="M35 16V133H346" stroke="var(--line)" fill="none" />
        <text x="7" y="16">
          损失
        </text>
        <text x="347" y="138">
          w
        </text>
        <polyline
          points={points}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.5"
        />
        {[-1, 0, 1, 2, 3, 4, 5].map((x) => (
          <text key={x} x={px(x)} y="154" textAnchor="middle">
            {x}
          </text>
        ))}
        <line
          x1={px(w)}
          x2={px(w)}
          y1={py(loss(w))}
          y2="133"
          stroke="var(--muted)"
          strokeDasharray="3 3"
        />
        <circle cx={px(w)} cy={py(loss(w))} r="6" fill="var(--series-2)" />
      </svg>
      <Slider
        label="模型预测值 w"
        min={-1}
        max={5}
        step={0.5}
        value={w}
        onChange={setW}
      />
      <p className="fit-result" aria-live="polite">
        当前损失 = ({w} − 2)² / 2 = <strong>{loss(w)}</strong>
      </p>
    </div>
  );
}

export function LearningHome({ done }: { done: number[] }) {
  return (
    <>
      <div className="start-layout">
        <div className="start-copy">
          <h1>训练怎样让预测更准？</h1>
          <p>
            先试着把一个数调准，再学算法如何自己找到下降方向。沿着 14
            讲，你会把同一个问题追到大模型训练和生成时的显存开销。
          </p>
          <Resume done={done} />
          <a href="#intro">查看完整学习路线</a>
        </div>
        <FirstFit />
      </div>
      <section className="home-outline">
        <h2>接下来会学到什么</h2>
        <ol>
          {stages.map((stage) => (
            <li key={stage.title}>
              <small>
                第 {stage.ids[0]}–{stage.ids.at(-1)} 讲
              </small>
              <a href={lessonHref(stage.ids[0])}>{stage.title}</a>
              <p>{stage.outcome}</p>
            </li>
          ))}
        </ol>
        <a href="#homework">用三份作业练习书面推导</a> ·{" "}
        <a href="#map">按讲次查找笔记和实验</a> ·{" "}
        <a href="#gd">进入完整 GD 实验室</a>
      </section>
    </>
  );
}

export function CourseIntroduction({ done }: { done: number[] }) {
  return (
    <>
      <div className="lab-intro">
        <p>初学者学习路线</p>
        <h1>从优化问题到高效大模型训练</h1>
        <p>
          按讲次从上到下学习。每讲先读指定小节，只改变一个实验条件，最后用自己的话回答检查题。可以随时回到前面的讲次补基础。
        </p>
        <Resume done={done} />
      </div>
      <div className="intro-stages">
        {stages.map((stage, i) => (
          <article key={stage.title}>
            <p className="intro-stage-range">
              阶段 {i + 1} · 已掌握{" "}
              {stage.ids.filter((id) => done.includes(id)).length}/
              {stage.ids.length} 讲
            </p>
            <h2>{stage.title}</h2>
            <p>{stage.outcome}</p>
            <ol className="stage-lessons">
              {stage.ids.map((id) => (
                <li key={id}>
                  <a href={lessonHref(id)}>
                    <small>第 {id} 讲</small>
                    {guides[id].question}
                  </a>
                  {done.includes(id) && <span>已掌握</span>}
                </li>
              ))}
            </ol>
            {i === 1 && (
              <p>
                学完前六讲，可以进入<a href="#homework">作业习题</a>
                ，从矩阵求导练到随机优化的收敛证明。
              </p>
            )}
            {i === 2 && (
              <p>
                第一次接触词向量或语言模型，可以先读
                <a href="#supplement/language-models">语言模型补充笔记</a>
                ，再进入第 7 讲。
              </p>
            )}
          </article>
        ))}
      </div>
      <section>
        <h2>走完路线后</h2>
        <p>
          试着为同一个模型分别估算训练和生成的开销，再解释每种优化改变了哪一项。
        </p>
        <a href="#review">做结课练习</a>
      </section>
      <SupplementCatalog />
    </>
  );
}

export function LectureGuide({ lecture: l }: { lecture: Lecture }) {
  const g = guides[l.id],
    stage = stages.find((s) => s.ids.includes(l.id))!;
  const sectionHref = (n: number) =>
    lessonHref(l.id) +
    "/" +
    encodeURIComponent(headingSlug(n + ". " + l.topics[n - 1]));
  return (
    <div className="lecture-guide">
      <p className="trail">
        <a href="#intro">{l.id === 1 ? "课程导论与学习路线" : "学习路线"}</a> /{" "}
        {stage.title} / 第 {l.id} 讲
      </p>
      <h1>{title(l)}</h1>
      <h2>{g.question}</h2>
      <p className="concept">{g.concept}</p>
      <p className="prior">
        {l.prerequisites.length ? (
          <>
            需要复习时先看{" "}
            {l.prerequisites.map((id) => (
              <a key={id} href={lessonHref(id)}>
                第 {id} 讲 · {title(course[id - 1])}{" "}
              </a>
            ))}
          </>
        ) : (
          "会比较两个数的大小、计算它们的差，就可以开始本讲。"
        )}
      </p>
      <ol className="guide-actions">
        <li>
          <a href={sectionHref(g.reading)}>先读 · {l.topics[g.reading - 1]}</a>
        </li>
        <li>
          <a href={practiceHref(l.id)}>
            动手 · {l.id === 1 ? "调整一次预测" : labNames[l.lab]}
          </a>
          <p>{g.task}</p>
        </li>
        <li>
          <a href={checkHref(l.id)}>检查理解 · 回答本讲问题</a>
        </li>
      </ol>
      <details>
        <summary>深入阅读 · 本讲全部 {l.topics.length} 节</summary>
        <ol>
          {l.topics.map((topic, i) => (
            <li key={topic}>
              <a href={sectionHref(i + 1)}>{topic}</a>
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}
export function Checkpoint({
  lecture: l,
  done,
  toggle,
}: {
  lecture: Lecture;
  done: number[];
  toggle: (id: number) => void;
}) {
  const g = guides[l.id],
    next = course.find((x) => x.id === l.id + 1);
  return (
    <section id="checkpoint" className="checkpoint">
      <h2>检查理解</h2>
      <p>{g.check}</p>
      <details>
        <summary>对照参考解答</summary>
        <p>{g.answer}</p>
      </details>
      <p>
        用
        <a href={lessonHref(l.id) + "/" + encodeURIComponent("自测")}>
          原笔记自测
        </a>
        检查整讲内容，再决定是否标记已掌握。想再试一次，可以
        <a href={practiceHref(l.id)}>重做本讲练习</a>。
      </p>
      <div className="study-links">
        <button aria-pressed={done.includes(l.id)} onClick={() => toggle(l.id)}>
          {done.includes(l.id) ? "取消掌握标记" : "标记已掌握"}
        </button>
        {next ? (
          <a href={lessonHref(next.id)}>下一讲 · {title(next)}</a>
        ) : (
          <a href="#review">进入结课练习</a>
        )}
      </div>
    </section>
  );
}
export function PracticeGuide({ lecture: l }: { lecture: Lecture }) {
  return (
    <div className="practice-guide">
      <strong>第 {l.id} 讲的观察任务</strong>
      <p>{guides[l.id].task}</p>
      <a href={checkHref(l.id)}>返回第 {l.id} 讲检查理解</a>
    </div>
  );
}
export function Review() {
  return (
    <section className="review">
      <a href="#intro">回到学习路线</a>
      <h1>结课练习：为一次微调与生成算账</h1>
      <p>
        假设训练中一个 1024×1024 权重矩阵使用 FP32 的 Adam 状态。生成时每层保存
        K 和 V，使用 32 层、8 个 KV 头、头宽 128、每元素 2
        字节。先写下你的估算，再打开实验核对。
      </p>
      <ol className="review-tasks">
        <li>
          <h2>先区分两种训练波动</h2>
          <p>
            在第 5 讲选择狭长目标，默认起点下把 GD 步长从 0.08 改到 0.12。再到第
            6 讲固定步长和种子，把非零噪声下的批量从 1 改成
            8。用曲率、步长和采样方差解释两种波动。
          </p>
          <a href="#gd">观察确定性轨迹</a> · <a href="#sgd">观察随机轨迹</a>
        </li>
        <li>
          <h2>训练时需要保存什么？</h2>
          <p>
            算出这个矩阵的两个 Adam 状态占多少 MiB，再把状态精度改为 16
            位重新估算。
          </p>
          <a href="#resources">用优化器资源账本核对</a>
        </li>
        <li>
          <h2>生成时哪一项随长度增长？</h2>
          <p>
            在 batch 为 1 的情况下把迭代位置设为 1024，再把 batch 改为
            2。分别记下当前 KV 缓存大小。
          </p>
          <a href="#inference">用 KV Cache 实验核对</a>
        </li>
        <li>
          <h2>给出带条件的选择</h2>
          <p>
            如果问题出在长上下文生成，降低训练时的优化器状态精度能解决它吗？指出你会调整哪个量，以及估算中遗漏的一项开销。
          </p>
        </li>
      </ol>
      <details>
        <summary>核对计算与解释</summary>
        <p>
          狭长预设的最大曲率为 24，GD 对所有起点稳定的步长上界是
          2/24，且须严格小于它。默认起点含有陡方向分量；0.08 时该分量衰减，0.12
          时振荡放大。随机实验中的独立批平均则把每个坐标的噪声方差降到单样本的八分之一。
        </p>
        <p>
          两个 Adam 状态共 2 × 1024² 个元素，占 8 MiB（FP32）或 4 MiB（16
          位）。KV 缓存共 2 × 1 × 1024 × 32 × 8 × 128 × 2 字节，即 128
          MiB；batch 翻倍后为 256 MiB。
        </p>
        <p>
          训练状态精度影响前一笔开销。长上下文生成时可以在服务允许的范围内缩短保留的上下文，这会影响可利用的历史信息。估算只计有效缓存，模型权重和分配器预留空间还要另算。
        </p>
      </details>
      <a href="#map">回课程地图复习</a>
    </section>
  );
}
