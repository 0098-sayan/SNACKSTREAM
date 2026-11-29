import { Link } from "react-router-dom";
import ReelFeed from "../../components/ReelFeed";
import useFeed from "../../hooks/useFeed";
import useFoodActions from "../../hooks/useFoodActions";
import { useAuth } from "../../contexts/AuthContext";
import { EmptyState, ErrorState, LoginPrompt, Spinner } from "../../components/ui";

export default function Home() {
  const { isPartner } = useAuth();
  const { items, setItems, loading, loadingMore, hasMore, error, loadMore, reload } = useFeed();
  const { toggleLike, toggleSave, setCommentCount, loginPrompt, openLoginPrompt, closeLoginPrompt } =
    useFoodActions(setItems);

  if (loading && items.length === 0) {
    return (
      <div className="flex h-screen-safe items-center justify-center">
        <Spinner size={32} />
      </div>
    );
  }

  if (error && items.length === 0) {
    return (
      <div className="flex h-screen-safe items-center justify-center">
        <ErrorState message={error} onRetry={reload} />
      </div>
    );
  }

  return (
    <>
      <ReelFeed
        items={items}
        onLike={toggleLike}
        onSave={toggleSave}
        onCommentCountChange={setCommentCount}
        onRequireLogin={openLoginPrompt}
        onLoadMore={loadMore}
        hasMore={hasMore}
        loadingMore={loadingMore}
        empty={
          <div className="flex h-screen-safe items-center justify-center">
            <EmptyState
              title="No videos yet"
              message={
                isPartner
                  ? "Be the first to share a dish with the community."
                  : "Kitchens haven't posted anything yet. Check back soon!"
              }
              action={
                isPartner ? (
                  <Link to="/create-food" className="btn-primary">Upload your first video</Link>
                ) : (
                  <Link to="/food-partner/register" className="btn-secondary">Are you a kitchen? Join as a partner</Link>
                )
              }
            />
          </div>
        }
      />
      <LoginPrompt reason={loginPrompt} onClose={closeLoginPrompt} />
    </>
  );
}
