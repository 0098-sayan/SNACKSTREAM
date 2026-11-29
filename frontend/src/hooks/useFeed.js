import { useCallback, useEffect, useRef, useState } from "react";
import { foodApi, getErrorMessage } from "../lib/api";

/**
 * Cursor-paginated feed loader.
 * Re-fetches from the start whenever `params` (serialised) or `enabled` change.
 */
export default function useFeed(params = {}, { limit = 8, enabled = true } = {}) {
  const [items, setItems] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const key = JSON.stringify(params);
  const reqRef = useRef(0);

  const load = useCallback(
    async (nextCursor) => {
      const reqId = ++reqRef.current;
      const isFirst = !nextCursor;
      isFirst ? setLoading(true) : setLoadingMore(true);
      setError(null);
      try {
        const { data } = await foodApi.list({ ...JSON.parse(key), limit, cursor: nextCursor || undefined });
        if (reqId !== reqRef.current) return; // stale response
        setItems((prev) => {
          if (isFirst) return data.fooditems;
          const seen = new Set(prev.map((i) => i._id));
          return [...prev, ...data.fooditems.filter((i) => !seen.has(i._id))];
        });
        setCursor(data.nextCursor);
        setHasMore(Boolean(data.nextCursor));
      } catch (err) {
        if (reqId !== reqRef.current) return;
        setError(getErrorMessage(err, "Failed to load videos."));
      } finally {
        if (reqId === reqRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [key, limit]
  );

  useEffect(() => {
    if (!enabled) return;
    setItems([]);
    setCursor(null);
    setHasMore(true);
    load(null);
  }, [load, enabled]);

  const loadMore = useCallback(() => {
    if (!loading && !loadingMore && hasMore && cursor) load(cursor);
  }, [loading, loadingMore, hasMore, cursor, load]);

  const reload = useCallback(() => load(null), [load]);

  return { items, setItems, loading, loadingMore, hasMore, error, loadMore, reload };
}
