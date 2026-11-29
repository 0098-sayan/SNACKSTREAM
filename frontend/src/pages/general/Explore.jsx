import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import useFeed from "../../hooks/useFeed";
import { foodApi } from "../../lib/api";
import FoodGrid, { FoodGridSkeleton } from "../../components/FoodGrid";
import { EmptyState, ErrorState, Icon, Spinner } from "../../components/ui";

const SORTS = [
  { value: "latest", label: "Newest" },
  { value: "popular", label: "Most liked" },
];

export default function Explore() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const category = params.get("category") || "";
  const sort = params.get("sort") === "popular" ? "popular" : "latest";
  const [input, setInput] = useState(q);
  const [categories, setCategories] = useState([]);
  const sentinel = useRef(null);

  // keep input in sync on back/forward
  useEffect(() => setInput(q), [q]);

  // debounce search typing into the URL
  useEffect(() => {
    const t = setTimeout(() => {
      if (input.trim() === q) return;
      const next = new URLSearchParams(params);
      input.trim() ? next.set("q", input.trim()) : next.delete("q");
      setParams(next, { replace: true });
    }, 350);
    return () => clearTimeout(t);
  }, [input, q, params, setParams]);

  useEffect(() => {
    foodApi
      .categories()
      .then(({ data }) => setCategories(data.categories))
      .catch(() => {});
  }, []);

  const feedParams = useMemo(
    () => ({ q: q || undefined, category: category || undefined, sort }),
    [q, category, sort]
  );
  const { items, loading, loadingMore, hasMore, error, loadMore, reload } = useFeed(feedParams, { limit: 12 });

  // infinite scroll
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && loadMore(), { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Explore</h1>
      <p className="mt-1 text-sm text-muted">Find your next favourite bite.</p>

      <div className="relative mt-5">
        <Icon name="search" size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
        <input
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search dishes, cuisines, ingredients…"
          className="input h-12 pl-12 pr-10"
          aria-label="Search food"
        />
        {input && (
          <button
            onClick={() => setInput("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/50 hover:text-white"
            aria-label="Clear search"
          >
            <Icon name="close" size={18} />
          </button>
        )}
      </div>

      <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {SORTS.map((s) => (
          <button
            key={s.value}
            onClick={() => setParam("sort", s.value === "latest" ? "" : s.value)}
            className={`chip shrink-0 ${sort === s.value ? "chip-active" : ""}`}
          >
            {s.label}
          </button>
        ))}
        {categories.length > 0 && <span className="mx-1 h-6 w-px shrink-0 bg-line" />}
        {categories.map((c) => {
          const active = category.toLowerCase() === c.name.toLowerCase();
          return (
            <button
              key={c.name}
              onClick={() => setParam("category", active ? "" : c.name)}
              className={`chip shrink-0 ${active ? "chip-active" : ""}`}
            >
              #{c.name}
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        {loading && items.length === 0 ? (
          <FoodGridSkeleton count={8} />
        ) : error && items.length === 0 ? (
          <ErrorState message={error} onRetry={reload} />
        ) : items.length === 0 ? (
          <EmptyState
            icon="search"
            title="No results"
            message={q || category ? "Try a different search or clear the filters." : "No videos have been posted yet."}
            action={
              (q || category) && (
                <button className="btn-secondary" onClick={() => setParams({})}>
                  Clear filters
                </button>
              )
            }
          />
        ) : (
          <FoodGrid items={items} showPartner />
        )}
        <div ref={sentinel} className="flex h-16 items-center justify-center">
          {loadingMore && <Spinner size={22} />}
          {!hasMore && items.length > 0 && <span className="text-xs text-muted">That's everything</span>}
        </div>
      </div>
    </div>
  );
}
