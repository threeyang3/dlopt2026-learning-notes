import { lazy, Suspense, useEffect, useState } from "react";
import { course, labNames, lectureTitle, resource } from "./content/course";
import { guides, practiceHref } from "./content/path";
import {
  CourseIntroduction,
  PracticeGuide,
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
import { SiteHeader, LabDirectory } from "./components/Navigation";
import { LearningHome } from "./components/LearningHome";
import { useCourseProgress } from "./components/useCourseProgress";
const Homework = lazy(() => import("./components/Homework"));
const LectureReader = lazy(() => import("./components/LectureReader"));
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
    { done, toggle, sessionOnly } = useCourseProgress();
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("dlopt-theme", JSON.stringify(theme));
    } catch {}
  }, [theme]);
  const isHomework = route === "homework" || route.startsWith("homework/");
  const lecture = route.startsWith("lecture/")
    ? course.find((l) => l.id === +route.split("/")[1])
    : undefined;
  const supplement = route.startsWith("supplement/")
    ? supplements.find((entry) => entry.id === route.split("/")[1])
    : undefined;
  const documentToRead = lecture ?? supplement;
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
      <SiteHeader
        route={route}
        dark={theme === "dark"}
        onTheme={() => setTheme(theme === "dark" ? "light" : "dark")}
      />
      <div
        className={
          route === "home"
            ? "home-page"
            : documentToRead
              ? "reader-page"
              : Object.hasOwn(labNames, route)
                ? "lab-page"
                : "reading-page"
        }
      >
        <main id="main" tabIndex={-1}>
          {sessionOnly && (
            <p role="status" className="notice">
              浏览器无法保存课程进度。掌握标记只在本次打开期间有效。
            </p>
          )}
          {practice && (
            <>
              <PracticeGuide lecture={practice} />
              <LearningContext lab={route} />
            </>
          )}
          {!practice && Object.hasOwn(labNames, route) && (
            <div className="lab-guidance">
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
              <LearningContext lab={route} />
            </div>
          )}
          {route === "home" && <LearningHome done={done} />}
          {isHomework && (
            <Suspense fallback={<p role="status">正在载入作业例题…</p>}>
              <Homework route={route} />
            </Suspense>
          )}
          {route === "labs" && <LabDirectory />}
          {route === "review" && <Review />}
          {route === "map" && (
            <>
              <div className="lab-intro">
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
          {documentToRead && (
            <Suspense fallback={<p role="status">正在载入讲义…</p>}>
              <LectureReader
                key={documentToRead.slug}
                doc={documentToRead}
                route={route}
                anchor={routeAnchor(route)}
                done={done}
                toggle={toggle}
              />
            </Suspense>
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
            "labs",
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
            <span>DLOpt 2026</span>
            <a href="#sources">课程资料与核验说明</a>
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
        <h2>全部讲次</h2>
        <span>
          已掌握 {done.length} / {course.length} 讲
        </span>
      </div>
      <div className="course-map">
        {course.map((l) => (
          <article key={l.id}>
            <span className="lecture-number" aria-hidden="true">
              {String(l.id).padStart(2, "0")}
            </span>
            <div>
              <a
                className="course-title"
                aria-label={l.title}
                href={"#lecture/" + l.id}
              >
                {lectureTitle(l)}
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
