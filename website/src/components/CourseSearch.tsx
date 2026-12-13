import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import "../styles/search.css";

const Results = lazy(() => import("./SearchResults"));

function Magnifier() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="7" />
      <path d="m15 15 6 6" strokeLinecap="round" />
    </svg>
  );
}

export function SearchButton({
  slug,
  current,
  onOpen,
}: {
  slug?: string;
  current?: string;
  onOpen?: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (slug) return;
    function shortcut(event: globalThis.KeyboardEvent) {
      if (
        event.key !== "/" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.isComposing ||
        event.defaultPrevented ||
        document.querySelector("dialog[open]") ||
        (event.target instanceof HTMLElement &&
          (event.target.isContentEditable ||
            event.target.matches("input,textarea,select")))
      )
        return;
      event.preventDefault();
      button.current?.click();
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [slug]);

  useEffect(() => {
    if (!open) return;
    const close = () => dialog.current?.close();
    window.addEventListener("hashchange", close);
    return () => window.removeEventListener("hashchange", close);
  }, [open]);

  function navigate(event: KeyboardEvent<HTMLDialogElement>) {
    if (
      event.nativeEvent.isComposing ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    )
      return;
    if (!["Enter", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    const links = Array.from(
      event.currentTarget.querySelectorAll<HTMLAnchorElement>(".search-hits a"),
    );
    if (!links.length) return;
    const isField = event.target === field.current;
    if (isField && event.key === "Enter" && query.trim()) {
      event.preventDefault();
      links[0].click();
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const index = links.indexOf(event.target as HTMLAnchorElement);
    const next =
      event.key === "ArrowDown"
        ? index + 1
        : index === -1
          ? links.length - 1
          : index - 1;
    (links[next] ?? field.current)?.focus();
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-haspopup="dialog"
        className={slug ? "directory-trigger" : "search-trigger"}
        aria-label={slug ? "本讲目录与搜索" : "搜索课程"}
        onClick={() => {
          onOpen?.();
          dialog.current?.showModal();
          if (!slug) {
            field.current?.focus();
            field.current?.select();
          }
          setOpen(true);
        }}
      >
        {slug ? (
          <>
            <svg
              width="17"
              height="17"
              viewBox="0 0 20 20"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <path d="M1 4h3m2 0h13M1 10h3m2 0h13M1 16h3m2 0h13" />
            </svg>
            目录与搜索
          </>
        ) : (
          <>
            <Magnifier />
            <span>搜索知识点或题号</span>
            <kbd>/</kbd>
          </>
        )}
      </button>
      <dialog
        ref={dialog}
        className="course-search"
        aria-label="课程搜索"
        autoFocus={!!slug}
        onClose={() => {
          setOpen(false);
          if (slug) setQuery("");
        }}
        onKeyDown={navigate}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="search-field">
          <Magnifier />
          <input
            ref={field}
            type="search"
            aria-label="搜索关键词"
            placeholder="搜知识点或 HW2 11"
            autoComplete="off"
            maxLength={100}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" onClick={() => dialog.current?.close()}>
            关闭
          </button>
        </div>
        {open && (
          <Suspense fallback={<p role="status">正在载入课程索引…</p>}>
            <Results
              query={query}
              slug={slug}
              current={current}
              onSelect={() => dialog.current?.close()}
              onQuery={(q: string) => {
                setQuery(q);
                field.current?.focus();
              }}
            />
          </Suspense>
        )}
      </dialog>
    </>
  );
}
