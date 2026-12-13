import { useEffect, useRef, useState } from "react";
import { labNames } from "../content/course";
import { modules } from "../content/modules";
import { SearchButton } from "./CourseSearch";

const icons = {
  bulb: "M9 18h6m-5 3h4M9 15c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7Z",
  bookmark: "M6 3h12v18l-6-4-6 4z",
  question:
    "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 4 2.83c-.9.32-1 1-1 2M12 17h.01",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  right: "m9 6 6 6-6 6",
  down: "m6 9 6 6 6-6",
  menu: "M3 5h18M3 12h18M3 19h18",
  close: "m5 5 14 14M5 19 19 5",
  moon: "M20.8 13.8A9 9 0 0 1 10.2 3.2 9 9 0 1 0 20.8 13.8Z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5M4.2 19.8l1.5-1.5M18.3 5.7l1.5-1.5",
  book: "M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14",
  pen: "m15 5 4 4m-15 7 13-13q1-1 2 0l2 2q1 1 0 2L8 20l-5 1 1-5Zm9 5h8",
  lab: "M9 3h6M10 3v6L3.5 19A1.4 1.4 0 0 0 5 21h14a1.4 1.4 0 0 0 1.5-2L14 9V3M7.3 13.5q2-1.3 4.7 0t4.7 0",
  map: "M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2V5Zm7-2v16m6-14v16",
  check: "m4 12 5 5L20 6",
  reset: "M3 10a9 9 0 1 1 1.6 7.6M3 4v6h6",
};
export function Icon({
  name,
  size = 20,
}: {
  name: keyof typeof icons;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}

const navigation = [
  ["home", "学习首页"],
  ["map", "课程地图"],
  ["intro", "学习路线"],
  ["homework", "作业习题"],
  ["labs", "交互实验"],
  ["sources", "课程资料"],
];

export function SiteHeader({
  route,
  dark,
  onTheme,
}: {
  route: string;
  dark: boolean;
  onTheme: () => void;
}) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => setOpen(false), [route]);
  useEffect(() => {
    if (!open) return;
    function outside(e: Event) {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  const page = Object.hasOwn(labNames, route)
    ? "labs"
    : route.startsWith("lecture/")
      ? "map"
      : route.split("/")[0];
  const links = navigation.map(([key, name]) => (
    <a
      key={key}
      href={"#" + key}
      aria-current={page === key ? "page" : undefined}
      onClick={() => setOpen(false)}
    >
      {name}
    </a>
  ));
  return (
    <header
      ref={header}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="masthead">
        <a className="brand" href="#home" onClick={() => setOpen(false)}>
          <svg width="38" height="36" viewBox="0 0 40 36" aria-hidden="true">
            <path d="M1 5h8l11 19L31 5h8L20 36Z" fill="currentColor" />
            <path d="M13 5h14l-7 12Z" fill="currentColor" opacity=".58" />
          </svg>
          <span>
            DLOpt <b>2026</b>
          </span>
        </a>
        <nav aria-label="主导航">{links}</nav>
        <SearchButton onOpen={() => setOpen(false)} />
        <button
          className="theme-toggle"
          type="button"
          aria-label="切换主题"
          title={dark ? "切换到浅色" : "切换到深色"}
          onClick={onTheme}
        >
          <Icon name={dark ? "sun" : "moon"} size={21} />
        </button>
        <button
          className="mobile-menu-toggle"
          ref={toggle}
          type="button"
          aria-label={open ? "关闭导航菜单" : "打开导航菜单"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? "close" : "menu"} />
        </button>
        <nav id="mobile-navigation" aria-label="移动主导航" hidden={!open}>
          {links}
          <strong>全部实验</strong>
          {Object.entries(labNames).map(([key, name]) => (
            <a
              key={key}
              href={"#" + key}
              aria-current={route === key ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {name}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

const labGroups = [
  { name: "矩阵与优化", keys: ["linear", "gd", "sgd", "zeroth"] },
  { name: "语言模型与注意力", keys: ["language-models", "attention", "flash"] },
  {
    name: "高效训练与推理",
    keys: ["subspace", "distributed", "precision", "inference", "resources"],
  },
];

export function LabDirectory() {
  return (
    <>
      <h1>交互实验</h1>
      {labGroups.map((group) => (
        <section key={group.name} className="lab-directory">
          <h2>{group.name}</h2>
          {group.keys.map((key) => (
            <a key={key} href={"#" + key}>
              <strong>{labNames[key]}</strong>
              <span>{modules[key].goal}</span>
              <Icon name="right" size={17} />
            </a>
          ))}
        </section>
      ))}
    </>
  );
}
