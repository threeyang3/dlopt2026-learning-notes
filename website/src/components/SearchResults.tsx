import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { searchCourse, type SearchKind } from "../content/search";
import { followReadingLink } from "./HomeworkReadingReturn";

type Scope = SearchKind | "全部" | "本讲";
export default function SearchResults({
  query,
  slug,
  current,
  onSelect,
  onQuery,
}: {
  query: string;
  slug?: string;
  current?: string;
  onSelect: () => void;
  onQuery: (query: string) => void;
}) {
  const [scope, setScope] = useState<Scope>(slug ? "本讲" : "全部");
  const list = useRef<HTMLDivElement>(null);
  const local = scope === "本讲";
  const outline = local && !query.trim();
  const matches = searchCourse(query, local ? slug : undefined);
  const words = query.normalize("NFKC").trim().split(/\s+/).filter(Boolean);
  const pattern = words.length
    ? new RegExp(
        "(" +
          words.map((w) => w.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&")).join("|") +
          ")",
        "iu",
      )
    : null;
  function highlight(text: string) {
    if (!pattern) return text;
    return text
      .split(pattern)
      .map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
  }
  const scopes: Scope[] = ["全部", "讲义", "习题", "实验"];
  if (slug) scopes.unshift("本讲");
  const hits = matches.filter((m) =>
    local ? m.slug === slug : scope === "全部" || m.kind === scope,
  );

  useLayoutEffect(() => {
    if (!list.current) return;
    list.current.scrollTop = 0;
    if (outline)
      list.current
        .querySelector("[aria-current]")
        ?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [scope, query, outline]);

  function select(e: MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
      return;
    onSelect();
    followReadingLink(e);
  }

  return (
    <>
      <div className="search-scopes" role="group" aria-label="搜索范围">
        {scopes.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={scope === s}
            onClick={() => setScope(s)}
          >
            {s}
          </button>
        ))}
        <span role="status">{hits.length} 项</span>
      </div>
      <div className="search-hits" ref={list}>
        {!query.trim() && scope === "全部" && (
          <div className="search-examples">
            试试{" "}
            {["Hessian", "反向传播", "HW2 11", "FlashAttention"].map((q) => (
              <button type="button" key={q} onClick={() => onQuery(q)}>
                {q}
              </button>
            ))}
          </div>
        )}
        {!hits.length && (
          <div className="search-empty">
            <p>
              没有找到匹配项。
              {scope !== "全部" && matches.length
                ? "其他范围有匹配内容。"
                : "可以改用更短的关键词，或按题号查找。"}
            </p>
            {scope !== "全部" && matches.length > 0 ? (
              <button type="button" onClick={() => setScope("全部")}>
                查看全部 {matches.length} 项
              </button>
            ) : (
              <button type="button" onClick={() => onQuery("")}>
                清空关键词
              </button>
            )}
          </div>
        )}
        {hits.map((hit) => (
          <a
            key={hit.href}
            href={hit.href}
            onClick={select}
            aria-current={
              local &&
              current &&
              hit.href.endsWith("/" + encodeURIComponent(current))
                ? "location"
                : undefined
            }
            className={outline ? "outline-item" : undefined}
            style={
              outline
                ? {
                    paddingInlineStart:
                      16 + Math.max(0, (hit.depth ?? 2) - 2) * 18,
                  }
                : undefined
            }
          >
            {!outline && <span className="hit-label">{hit.label}</span>}
            <span>
              {highlight(hit.title)}
              {hit.snippet && <small>{highlight(hit.snippet)}</small>}
            </span>
          </a>
        ))}
      </div>
    </>
  );
}
