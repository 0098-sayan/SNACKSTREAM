import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ReelFeed from "../../components/ReelFeed";
import useFoodActions from "../../hooks/useFoodActions";
import { foodApi, getErrorMessage } from "../../lib/api";
import { EmptyState, Icon, LoginPrompt, Spinner } from "../../components/ui";

/** Single video page, used for shared links and grid taps. More from the same store follows. */
export default function Watch() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const actions = useFoodActions(setItems);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    (async () => {
      try {
        const { data } = await foodApi.get(id);
        if (cancelled) return;
        const first = data.food;
        setItems([first]);
        const partnerId = first.foodPartner?._id;
        if (partnerId) {
          const more = await foodApi.list({ partner: partnerId, limit: 10 });
          if (!cancelled) {
            setItems([first, ...more.data.fooditems.filter((f) => f._id !== first._id)]);
          }
        }
      } catch (err) {
        if (!cancelled) setError(err.response?.status === 404 ? "notfound" : getErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading && items.length === 0) {
    return (
      <div className="flex h-screen-safe items-center justify-center">
        <Spinner size={32} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen-safe items-center justify-center">
        <EmptyState
          icon="alert"
          title={error === "notfound" ? "Video not found" : "Couldn't load video"}
          message={error === "notfound" ? "It may have been removed by the kitchen." : error}
          action={<Link to="/" className="btn-primary">Back to feed</Link>}
        />
      </div>
    );
  }

  return (
    <>
      <button
        onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))}
        className="fixed left-3 top-[4.5rem] z-40 flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md hover:bg-black/60 md:left-6 md:top-20"
        aria-label="Go back"
      >
        <Icon name="back" size={22} />
      </button>
      <ReelFeed
        items={items}
        onLike={actions.toggleLike}
        onSave={actions.toggleSave}
        onCommentCountChange={actions.setCommentCount}
        onRequireLogin={actions.openLoginPrompt}
      />
      <LoginPrompt reason={actions.loginPrompt} onClose={actions.closeLoginPrompt} />
    </>
  );
}
