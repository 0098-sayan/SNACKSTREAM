import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { foodApi, getErrorMessage } from "../../lib/api";
import useFoodActions from "../../hooks/useFoodActions";
import FoodGrid, { FoodGridSkeleton } from "../../components/FoodGrid";
import { EmptyState, ErrorState, Icon } from "../../components/ui";

export default function Saved() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const removeFromList = useCallback((item) => setItems((l) => l.filter((i) => i._id !== item._id)), []);
  const { toggleSave } = useFoodActions(setItems, { onUnsave: removeFromList });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await foodApi.saved();
      setItems(data.savedFoods.map((s) => s.food));
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load saved videos."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Saved</h1>
          <p className="mt-1 text-sm text-muted">
            {items.length ? `${items.length} saved ${items.length === 1 ? "bite" : "bites"}` : "Your collection of favourite dishes."}
          </p>
        </div>
      </div>

      <div className="mt-6">
        {loading ? (
          <FoodGridSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <EmptyState
            icon="bookmark"
            title="Nothing saved yet"
            message="Tap the bookmark on any video to keep it here for later."
            action={<Link to="/" className="btn-primary">Start exploring</Link>}
          />
        ) : (
          <FoodGrid
            items={items}
            showPartner
            renderActions={(item) => (
              <button
                onClick={() => toggleSave(item)}
                className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-accent backdrop-blur-md hover:bg-black/70"
                aria-label={`Remove ${item.name} from saved`}
                title="Remove from saved"
              >
                <Icon name="bookmark" size={18} filled />
              </button>
            )}
          />
        )}
      </div>
    </div>
  );
}
