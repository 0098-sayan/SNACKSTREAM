import { useCallback, useEffect, useRef, useState } from "react";
import { foodApi, getErrorMessage } from "../lib/api";
import { timeAgo } from "../lib/format";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Avatar, Icon, Modal, Spinner } from "./ui";

export default function CommentsSheet({ food, onClose, onCountChange, onRequireLogin }) {
  const open = Boolean(food);
  const foodId = food?._id;
  const { user, isUser, isAuthenticated } = useAuth();
  const toast = useToast();
  const [comments, setComments] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);
  const inputRef = useRef(null);

  const load = useCallback(
    async (next) => {
      if (!foodId) return;
      setLoading(true);
      setError("");
      try {
        const { data } = await foodApi.comments(foodId, { cursor: next || undefined });
        setComments((prev) => (next ? [...prev, ...data.comments] : data.comments));
        setCursor(data.nextCursor);
      } catch (err) {
        setError(getErrorMessage(err, "Couldn't load comments."));
      } finally {
        setLoading(false);
      }
    },
    [foodId]
  );

  useEffect(() => {
    setComments([]);
    setCursor(null);
    setText("");
    if (foodId) load(null);
  }, [foodId, load]);

  const submit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return onRequireLogin?.();
    if (!isUser) return toast.info("Only customer accounts can comment.");
    const value = text.trim();
    if (!value) return;
    setPosting(true);
    try {
      const { data } = await foodApi.addComment(foodId, value);
      setComments((prev) => [data.comment, ...prev]);
      setText("");
      onCountChange?.(foodId, data.commentCount);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setPosting(false);
    }
  };

  const remove = async (comment) => {
    const prev = comments;
    setComments((list) => list.filter((c) => c._id !== comment._id));
    try {
      const { data } = await foodApi.deleteComment(comment._id);
      onCountChange?.(foodId, data.commentCount);
    } catch (err) {
      setComments(prev);
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Modal open={open} onClose={onClose} variant="sheet" labelledBy="comments-title">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 id="comments-title" className="font-bold">
          Comments {food?.commentCount ? <span className="text-muted">· {food.commentCount}</span> : null}
        </h2>
        <button onClick={onClose} className="rounded-full p-1.5 text-muted hover:bg-white/5 hover:text-white" aria-label="Close comments">
          <Icon name="close" size={20} />
        </button>
      </div>

      <div className="min-h-[200px] flex-1 overflow-y-auto px-5 py-3">
        {error && <p className="py-6 text-center text-sm text-red-300">{error}</p>}
        {!loading && !error && comments.length === 0 && (
          <div className="py-12 text-center">
            <p className="font-semibold">No comments yet</p>
            <p className="mt-1 text-sm text-muted">Be the first to share what you think.</p>
          </div>
        )}
        <ul className="space-y-4">
          {comments.map((c) => (
            <li key={c._id} className="group flex gap-3">
              <Avatar name={c.user?.fullName} size={34} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="truncate text-sm font-semibold">{c.user?.fullName || "Deleted user"}</span>
                  <span className="shrink-0 text-xs text-muted">{timeAgo(c.createdAt)}</span>
                </div>
                <p className="mt-0.5 break-words text-sm text-white/85">{c.text}</p>
              </div>
              {isUser && String(c.user?._id) === String(user?._id) && (
                <button
                  onClick={() => remove(c)}
                  className="self-start rounded-lg p-1.5 text-muted opacity-100 hover:bg-white/5 hover:text-red-300 sm:opacity-0 sm:group-hover:opacity-100"
                  aria-label="Delete comment"
                >
                  <Icon name="trash" size={16} />
                </button>
              )}
            </li>
          ))}
        </ul>
        {loading && (
          <div className="flex justify-center py-6">
            <Spinner size={20} />
          </div>
        )}
        {!loading && cursor && (
          <button onClick={() => load(cursor)} className="btn-ghost mx-auto mt-3 flex">
            Load more
          </button>
        )}
      </div>

      <form onSubmit={submit} className="flex items-center gap-2 border-t border-line p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => !isAuthenticated && onRequireLogin?.()}
          maxLength={300}
          placeholder={isAuthenticated ? "Add a comment…" : "Sign in to comment"}
          className="input py-2.5"
          aria-label="Add a comment"
        />
        <button type="submit" disabled={posting || !text.trim()} className="btn-primary h-11 w-11 shrink-0 p-0" aria-label="Post comment">
          {posting ? <Spinner size={16} /> : <Icon name="send" size={18} />}
        </button>
      </form>
    </Modal>
  );
}
