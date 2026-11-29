import { useCallback, useRef, useState } from "react";
import { foodApi, getErrorMessage } from "../lib/api";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";

/**
 * Optimistic like / save handlers shared by every screen that shows food.
 * `setItems` is the state setter of the list holding the items.
 */
export default function useFoodActions(setItems, { onUnsave } = {}) {
  const { isAuthenticated, isUser } = useAuth();
  const toast = useToast();
  const [loginPrompt, setLoginPrompt] = useState(null);
  const pending = useRef(new Set());

  const patch = useCallback(
    (id, fn) => setItems((list) => list.map((it) => (it._id === id ? { ...it, ...fn(it) } : it))),
    [setItems]
  );

  const guard = useCallback(
    (reason) => {
      if (!isAuthenticated) {
        setLoginPrompt(reason);
        return false;
      }
      if (!isUser) {
        toast.info("Switch to a customer account to like, save or comment.");
        return false;
      }
      return true;
    },
    [isAuthenticated, isUser, toast]
  );

  const runToggle = useCallback(
    async (item, { flag, counter, request, reason }) => {
      if (!guard(reason)) return;
      const lockKey = `${flag}:${item._id}`;
      if (pending.current.has(lockKey)) return;
      pending.current.add(lockKey);

      const next = !item[flag];
      patch(item._id, (it) => ({
        [flag]: next,
        [counter]: Math.max(0, (it[counter] || 0) + (next ? 1 : -1)),
      }));
      try {
        const { data } = await request(item._id);
        const active = flag === "isLiked" ? data.liked : data.saved;
        patch(item._id, () => ({ [flag]: active, [counter]: data[counter] }));
        return active;
      } catch (err) {
        patch(item._id, (it) => ({
          [flag]: !next,
          [counter]: Math.max(0, (it[counter] || 0) + (next ? -1 : 1)),
        }));
        toast.error(getErrorMessage(err));
      } finally {
        pending.current.delete(lockKey);
      }
    },
    [guard, patch, toast]
  );

  const toggleLike = useCallback(
    (item) =>
      runToggle(item, { flag: "isLiked", counter: "likeCount", request: foodApi.like, reason: "like" }),
    [runToggle]
  );

  const toggleSave = useCallback(
    async (item) => {
      const active = await runToggle(item, {
        flag: "isSaved",
        counter: "savesCount",
        request: foodApi.save,
        reason: "save",
      });
      if (active === true) toast.success("Saved to your collection");
      if (active === false) onUnsave?.(item);
    },
    [runToggle, toast, onUnsave]
  );

  const setCommentCount = useCallback(
    (id, commentCount) => patch(id, () => ({ commentCount })),
    [patch]
  );

  return {
    toggleLike,
    toggleSave,
    setCommentCount,
    guard,
    loginPrompt,
    openLoginPrompt: setLoginPrompt,
    closeLoginPrompt: () => setLoginPrompt(null),
  };
}
