import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { partnerApi, getErrorMessage } from "../../lib/api";
import { formatCount } from "../../lib/format";
import { useAuth } from "../../contexts/AuthContext";
import FoodGrid, { FoodGridSkeleton } from "../../components/FoodGrid";
import { Avatar, EmptyState, Icon } from "../../components/ui";

export default function Profile() {
  const { id } = useParams();
  const { user, isPartner } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const isOwner = isPartner && user?._id === id;

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await partnerApi.get(id);
      setProfile(data.foodPartner);
    } catch (err) {
      setError(err.response?.status === 404 || err.response?.status === 400 ? "notfound" : getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <EmptyState
          icon="store"
          title={error === "notfound" ? "Store not found" : "Couldn't load store"}
          message={error === "notfound" ? "This kitchen may no longer be on SnackStream." : error}
          action={
            error === "notfound" ? (
              <Link to="/" className="btn-primary">Back to feed</Link>
            ) : (
              <button onClick={load} className="btn-secondary">Try again</button>
            )
          }
        />
      </div>
    );
  }

  const stats = profile?.stats || {};
  const mapsUrl = profile?.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile.address)}`
    : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <section className="card relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/15 blur-3xl" />
        {loading ? (
          <div className="flex items-center gap-5">
            <div className="skeleton h-20 w-20 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-6 w-48 rounded" />
              <div className="skeleton h-4 w-64 rounded" />
            </div>
          </div>
        ) : (
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
            <Avatar name={profile.name} size={84} className="ring-4 ring-surface-2" />
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{profile.name}</h1>
              {mapsUrl && (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-muted hover:text-white"
                >
                  <Icon name="pin" size={16} /> {profile.address}
                </a>
              )}
              {profile.bio && <p className="mt-3 max-w-xl text-sm text-white/80">{profile.bio}</p>}
              {isOwner && profile.phone && (
                <p className="mt-2 text-xs text-muted">Contact: {profile.contactName} · {profile.phone}</p>
              )}
            </div>
            {isOwner && (
              <div className="flex gap-2">
                <Link to="/dashboard" className="btn-secondary">
                  <Icon name="chart" size={18} /> Dashboard
                </Link>
                <Link to="/create-food" className="btn-primary">
                  <Icon name="plus" size={18} /> Upload
                </Link>
              </div>
            )}
          </div>
        )}

        <dl className="relative mt-6 grid grid-cols-3 gap-3 border-t border-line pt-5 text-center sm:max-w-md sm:text-left">
          {[
            ["Dishes", stats.totalMeals],
            ["Likes", stats.totalLikes],
            ["Views", stats.totalViews],
          ].map(([label, value]) => (
            <div key={label}>
              <dd className="text-xl font-bold">{loading ? "–" : formatCount(value)}</dd>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-8" aria-label="Videos">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
          <Icon name="grid" size={20} /> Menu videos
        </h2>
        {loading ? (
          <FoodGridSkeleton />
        ) : profile.foodItems.length === 0 ? (
          <div className="card">
            <EmptyState
              title="No videos yet"
              message={isOwner ? "Upload your first dish to start reaching customers." : "This kitchen hasn't posted any dishes yet."}
              action={isOwner && <Link to="/create-food" className="btn-primary">Upload a video</Link>}
            />
          </div>
        ) : (
          <FoodGrid items={profile.foodItems} />
        )}
      </section>
    </div>
  );
}
