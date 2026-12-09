import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { course, labNames, resource } from "./content/course";
import { guides, practiceHref } from "./content/path";
import {
  LearningHome,
  CourseIntroduction,
  LectureGuide,
  Checkpoint,
  PracticeGuide,
  FirstFit,
  Review,
} from "./components/LearningPath";
import { Sources } from "./components/Sources";
import { GradientLab } from "./labs/GradientLab";
import { LearningContext } from "./components/LearningContext";
import { StochasticLab } from "./labs/StochasticLab";
import { LinearLab } from "./labs/LinearLab";
import { ZerothLab } from "./labs/ZerothLab";
import { DistributedLab } from "./labs/DistributedLab";
import { AttentionLab } from "./labs/AttentionLab";
import { PrecisionLab } from "./labs/PrecisionLab";
import { InferenceLab } from "./labs/InferenceLab";
import { ResourcesLab } from "./labs/ResourcesLab";
import { SupplementCatalog, SupplementSources } from "./components/Supplements";
import supplements from "./content/supplements.json";
import { scheduleAnchorScroll } from "./components/anchor-scroll";
import { HomeworkReadingReturn } from "./components/HomeworkReadingReturn";
const Homework = lazy(() => import("./components/Homework"));
const LectureHomework = lazy(() =>
  import("./components/Homework").then((m) => ({ default: m.LectureHomework })),
);
const Notes = lazy(() =>
  import("./components/Notes").then((m) => ({ default: m.Notes })),
);
const SupplementNotes = lazy(() =>
  import("./components/Notes").then((m) => ({ default: m.SupplementNotes })),
);
const LanguageModelsLab = lazy(() =>
  import("./labs/LanguageModelsLab").then((m) => ({
    default: m.LanguageModelsLab,
  })),
);
function routeAnchor(route: string) {
  const match = /^(?:lecture\/\d+|supplement\/[a-z0-9-]+)\/(.+)$/.exec(route);
  if (!match) return undefined;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

function useRoute() {
  const [route, setRoute] = useState(location.hash.slice(1) || "home");
  useEffect(() => {
    const restoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    const listener = () => {
      const next = location.hash.slice(1) || "home";
      setRoute(next);
      if (!routeAnchor(next))
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    };
    addEventListener("hashchange", listener);
    return () => {
      removeEventListener("hashchange", listener);
      history.scrollRestoration = restoration;
    };
  }, []);
  return route;
}
function ReaderAnchor({ route }: { route: string }) {
  useEffect(() => {
    const anchor = routeAnchor(route);
    if (anchor) {
      return scheduleAnchorScroll(
        anchor,
        () => (location.hash.slice(1) || "home") === route,
      );
    }
  }, [route]);
  return null;
}
function stored<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}
export function App() {
  const path = useRoute(),
    practice = course.find((l) => l.id !== 1 && path === "practice/" + l.id),
    route = practice?.lab ?? path,
    [theme, setTheme] = useState(() => stored("dlopt-theme", "light")),
    [done, setDone] = useState<number[]>(() => stored("dlopt-progress", [])),
    [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const mobileMenuToggleRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("dlopt-theme", JSON.stringify(theme));
    } catch {}
  }, [theme]);
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [path]);
  function toggle(id: number) {
    const next = done.includes(id)
      ? done.filter((x) => x !== id)
      : [...done, id];
    setDone(next);
    try {
      localStorage.setItem("dlopt-progress", JSON.stringify(next));
    } catch {}
  }
  const isHomework = route === "homework" || route.startsWith("homework/");
  const lecture = route.startsWith("lecture/")
    ? course.find((l) => l.id === +route.split("/")[1])
    : undefined;
  const supplement = route.startsWith("supplement/")
    ? supplements.find((entry) => entry.id === route.split("/")[1])
    : undefined;
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById("main");
          main?.focus({ preventScroll: true });
          main?.scrollIntoView({ block: "start" });
        }}
      >
        跳至主要内容
      </a>
      <header>
        <a className="brand" href="#home">
          <span className="brand-mark">∇</span>
          <span>
            DLOpt <b>2026</b>
            <small>Interactive Learning Lab</small>
          </span>
        </a>
        <nav aria-label="主导航">
          <a aria-current={route === "home" ? "page" : undefined} href="#home">
            学习首页
          </a>
          <a aria-current={route === "map" ? "page" : undefined} href="#map">
            课程地图
          </a>
          <a
            aria-current={route === "intro" ? "page" : undefined}
            href="#intro"
          >
            学习路线
          </a>
          <a href="#homework" aria-current={isHomework ? "page" : undefined}>
            作业习题
          </a>
          <a
            href="#sources"
            aria-current={route === "sources" ? "page" : undefined}
          >
            资料与核验
          </a>
        </nav>
        <button
          className="mobile-menu-toggle"
          ref={mobileMenuToggleRef}
          aria-label={mobileMenuOpen ? "关闭导航菜单" : "打开导航菜单"}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          {mobileMenuOpen ? "关闭菜单" : "菜单"}
        </button>
        <div
          id="mobile-navigation"
          className="mobile-navigation"
          hidden={!mobileMenuOpen}
        >
          <nav
            aria-label="移动主导航"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setMobileMenuOpen(false);
                mobileMenuToggleRef.current?.focus();
              }
            }}
          >
            <span className="mobile-menu-label">页面</span>
            <a
              aria-current={route === "home" ? "page" : undefined}
              href="#home"
              onClick={() => setMobileMenuOpen(false)}
            >
              学习首页
            </a>
            <a
              aria-current={route === "intro" ? "page" : undefined}
              href="#intro"
              onClick={() => setMobileMenuOpen(false)}
            >
              学习路线
            </a>
            <a
              aria-current={route === "map" ? "page" : undefined}
              href="#map"
              onClick={() => setMobileMenuOpen(false)}
            >
              课程地图
            </a>
            <a
              aria-current={route === "sources" ? "page" : undefined}
              href="#sources"
              onClick={() => setMobileMenuOpen(false)}
            >
              资料与核验
            </a>
            <a
              href="#homework"
              aria-current={isHomework ? "page" : undefined}
              onClick={() => setMobileMenuOpen(false)}
            >
              作业习题
            </a>
            <span className="mobile-menu-label">动态实验</span>
            {Object.entries(labNames).map(([key, name]) => (
              <a
                aria-current={route === key ? "page" : undefined}
                key={key}
                href={"#" + key}
                onClick={() => setMobileMenuOpen(false)}
              >
                {name}
              </a>
            ))}
          </nav>
        </div>
        <button
          aria-label="切换主题"
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        >
          {theme === "light" ? "深色" : "浅色"}
        </button>
      </header>
      <div className="shell">
        <aside className="sidebar">
          <p>学习工作台</p>
          <a href="#map">
            14 讲知识地图 <span>{done.length}/14</span>
          </a>
          <a href="#homework" aria-current={isHomework ? "page" : undefined}>
            作业习题 <span>HW1–3</span>
          </a>
          <h3>动态实验</h3>
          {Object.entries(labNames).map(([key, name]) => (
            <a
              aria-current={route === key ? "page" : undefined}
              key={key}
              href={"#" + key}
            >
              {name}
            </a>
          ))}
        </aside>
        <main id="main" tabIndex={-1}>
          {practice && <PracticeGuide lecture={practice} />}
          {!practice && labNames[route] && (
            <div className="open-lab-guide">
              {route === "language-models" ? (
                <>
                  <p>
                    从「嵌入查表」开始，切换观察词，核对取出的词向量。继续到「n-gram
                    计数与生成」，观察上下文如何改变下一个词的分布。
                  </p>
                  <a href="#lecture/7">回到第 7 讲 · 注意力</a>
                </>
              ) : (
                <>
                  <strong>第一次做这个实验？</strong>{" "}
                  {course
                    .filter((l) => l.id !== 1 && l.lab === route)
                    .map((l) => (
                      <a key={l.id} href={practiceHref(l.id)}>
                        跟第 {l.id} 讲做一次
                      </a>
                    ))}
                </>
              )}
            </div>
          )}
          <LearningContext lab={route} />
          {route === "home" && (
            <>
              <LearningHome done={done} />
              <details
                open={showPreview}
                onToggle={(e) => setShowPreview(e.currentTarget.open)}
              >
                <summary>预览第 5 讲的梯度下降轨迹</summary>
                {showPreview && <GradientLab preview />}
              </details>
            </>
          )}
          {isHomework && (
            <Suspense fallback={<p role="status">正在载入作业例题…</p>}>
              <Homework route={route} />
            </Suspense>
          )}
          {route === "review" && <Review />}
          {route === "map" && (
            <>
              <div className="lab-intro">
                <p>课程路径</p>
                <h1>课程地图</h1>
                <p>
                  按讲次查找笔记、先修知识与实验。第一次学习可以从
                  <a href="#intro">初学者学习路线</a>开始。
                </p>
              </div>
              <CourseMap done={done} toggle={toggle} />
            </>
          )}
          {route === "intro" && <CourseIntroduction done={done} />}
          {route === "gd" && (
            <>
              <GradientLab />
              <Sources ids={[5]} />
            </>
          )}
          {lecture && (
            <>
              <HomeworkReadingReturn route={route} />
              <LectureGuide lecture={lecture} />
              {lecture.id >= 2 && lecture.id <= 6 && (
                <Suspense fallback={null}>
                  <LectureHomework lecture={lecture.id} />
                </Suspense>
              )}
              {lecture.id === 1 && <FirstFit />}
              <Checkpoint
                key={lecture.id}
                lecture={lecture}
                done={done}
                toggle={toggle}
              />
              {(lecture.id === 1 || lecture.id === 7) && <SupplementCatalog />}
              {lecture.id === 1 && (
                <p>
                  想预览模型内部的加权计算，可进入
                  <a href="#attention">关联实验：Attention</a>。第 7
                  讲会逐步介绍它。
                </p>
              )}
              <Suspense fallback={<p role="status">正在载入本讲笔记…</p>}>
                <Notes
                  id={lecture.id}
                  afterReading={
                    <p className="reading-return">
                      读完这一节，
                      <a href={practiceHref(lecture.id)}>
                        动手验证第 {lecture.id} 讲
                      </a>
                      ，或
                      <a href={"#lecture/" + lecture.id + "/checkpoint"}>
                        回到检查题
                      </a>
                      。
                    </p>
                  }
                />
                <ReaderAnchor route={route} />
              </Suspense>
              <p className="study-links">
                <a href={practiceHref(lecture.id)}>做本讲练习</a>
                <a href={"#lecture/" + lecture.id + "/checkpoint"}>
                  回到本讲检查题
                </a>
              </p>
              <Sources ids={[lecture.id]} />
            </>
          )}
          {route === "sources" && (
            <>
              <h1>资料与核验边界</h1>
              <p>
                verified
                表示明确范围内公式、条件和数值验证均有证据；partially_verified
                表示仍有来源或内容未独立复核；unverified
                表示尚未核验。课程整讲目前统一为
                partially_verified，不能由笔记既有审查记录直接升级为本轮全面核验。
              </p>
              <p>
                课程核心按现有 COURSE_SCOPE.md
                划分。跨年份复用不等于补充；延伸论文见 REFERENCES.md。第 9 讲
                Lite / MuonM 尚待课堂材料确认。
              </p>
              <a href={resource("SOURCE_AUDIT.md")}>查看原始审校记录</a>
              <SupplementCatalog />
              <SupplementSources id="language-models" />
              <Sources ids={course.map((x) => x.id)} />
            </>
          )}
          {route === "language-models" && (
            <Suspense fallback={<p role="status">正在载入语言模型实验室…</p>}>
              <LanguageModelsLab />
            </Suspense>
          )}
          {supplement && (
            <>
              <div className="lab-intro">
                <p>补充单元 · 不计入原 14 讲编号</p>
                <h1>{supplement.title}</h1>
                <p>{supplement.evidence}</p>
                <a className="button primary" href={"#" + supplement.lab}>
                  打开语言模型实验室
                </a>
              </div>
              <p>
                <a href="#lecture/7">补充阅读后进入第 7 讲</a>
              </p>
              <Suspense fallback={<p role="status">正在载入补充笔记…</p>}>
                <SupplementNotes id={supplement.id} />
                <ReaderAnchor route={route} />
              </Suspense>
              <SupplementSources id={supplement.id} />
            </>
          )}
          {route === "sgd" && <StochasticLab />}
          {route === "linear" && <LinearLab />}
          {route === "subspace" && <LinearLab subspace />}
          {route === "zeroth" && <ZerothLab />}
          {route === "distributed" && <DistributedLab />}
          {route === "attention" && <AttentionLab key="attention" />}
          {route === "flash" && <AttentionLab key="flash" flash />}
          {route === "precision" && <PrecisionLab />}
          {route === "inference" && <InferenceLab />}
          {route === "resources" && <ResourcesLab />}
          {![
            "home",
            "review",
            "intro",
            "map",
            "sources",
            ...Object.keys(labNames),
          ].includes(route) &&
            !lecture &&
            !isHomework &&
            !supplement && (
              <section>
                <h1>未找到页面</h1>
                <a href="#map">回到课程地图</a>
              </section>
            )}

          {practice && (
            <p className="study-links">
              <a href={"#lecture/" + practice.id + "/checkpoint"}>
                完成观察，回第 {practice.id} 讲对照解答
              </a>
            </p>
          )}
          <footer>
            DLOpt 2026 Interactive Learning Lab{" "}
            <span>本地计算 · 原始笔记可追溯 · 教学实验</span>
          </footer>
        </main>
      </div>
    </>
  );
}
function CourseMap({
  done,
  toggle,
}: {
  done: number[];
  toggle: (id: number) => void;
}) {
  return (
    <section>
      <div className="section-heading">
        <h2>课程知识地图</h2>
        <span>已掌握 {done.length} / 14</span>
      </div>
      <div className="course-map">
        {course.map((l) => (
          <article key={l.id}>
            <span className="lecture-number">
              {String(l.id).padStart(2, "0")}
            </span>
            <div>
              <a className="course-title" href={"#lecture/" + l.id}>
                {l.title}
              </a>
              <p>{guides[l.id].question}</p>
              <div className="topic-line">
                {l.topics.slice(0, 4).join(" / ")}
              </div>
              <p className="muted">
                先修：
                {l.prerequisites.length
                  ? l.prerequisites.map((id) => (
                      <a key={id} href={"#lecture/" + id}>
                        第 {id} 讲{" "}
                      </a>
                    ))
                  : "无"}{" "}
                · 课程核心
              </p>
              <a href={practiceHref(l.id)}>
                练习：{l.id === 1 ? "调整一次预测" : labNames[l.lab]}
              </a>{" "}
              <a href={resource(l.note)}>原始 Markdown</a>
              {l.id === 9 && <p className="muted">{l.scope}</p>}
            </div>
            <label className="check">
              <input
                type="checkbox"
                aria-label={"第 " + l.id + " 讲已掌握"}
                checked={done.includes(l.id)}
                onChange={() => toggle(l.id)}
              />
              已掌握
            </label>
          </article>
        ))}
      </div>
      <SupplementCatalog />
    </section>
  );
}
