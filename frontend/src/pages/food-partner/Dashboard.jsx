import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { foodApi, partnerApi, getErrorMessage, getFieldErrors } from "../../lib/api";
import { formatCount, formatPrice, timeAgo } from "../../lib/format";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { ConfirmDialog, EmptyState, ErrorState, Icon, Modal, Spinner, StatCard } from "../../components/ui";
import { Field, TextArea } from "../../components/Form";

function EditFoodModal({ item, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (item) {
      setForm({
        name: item.name || "",
        description: item.description || "",
        price: item.price ?? "",
        category: item.category || "",
      });
      setErrors({});
    }
  }, [item]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const { data } = await foodApi.update(item._id, form);
      onSaved(data.food);
      toast.success("Video updated");
      onClose();
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={Boolean(item)} onClose={busy ? undefined : onClose} title="Edit video">
      <form onSubmit={submit} className="space-y-4">
        <h2 className="text-lg font-bold">Edit details</h2>
        <Field label="Name" value={form.name || ""} onChange={set("name")} error={errors.name} required maxLength={80} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Price" type="number" min="0" step="0.01" value={form.price ?? ""} onChange={set("price")} error={errors.price} />
          <Field label="Category" value={form.category || ""} onChange={set("category")} error={errors.category} maxLength={30} />
        </div>
        <TextArea label="Description" value={form.description || ""} onChange={set("description")} error={errors.description} maxLength={500} rows={3} />
        <div className="flex gap-3 pt-2">
          <button type="button" className="btn-secondary flex-1" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" className="btn-primary flex-1" disabled={busy}>{busy ? <Spinner size={16} /> : "Save changes"}</button>
        </div>
      </form>
    </Modal>
  );
}

function EditProfileModal({ open, profile, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open && profile) {
      setForm({
        name: profile.name || "",
        contactName: profile.contactName || "",
        phone: profile.phone || "",
        address: profile.address || "",
        bio: profile.bio || "",
      });
      setErrors({});
    }
  }, [open, profile]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await partnerApi.updateMe(form);
      onSaved(data.foodPartner);
      toast.success("Store profile updated");
      onClose();
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={busy ? undefined : onClose} title="Edit store profile">
      <form onSubmit={submit} className="max-h-[80dvh] space-y-4 overflow-y-auto">
        <h2 className="text-lg font-bold">Store profile</h2>
        <Field label="Business name" value={form.name || ""} onChange={set("name")} error={errors.name} required />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Contact name" value={form.contactName || ""} onChange={set("contactName")} error={errors.contactName} required />
          <Field label="Phone" type="tel" value={form.phone || ""} onChange={set("phone")} error={errors.phone} required />
        </div>
        <Field label="Address" value={form.address || ""} onChange={set("address")} error={errors.address} required />
        <TextArea label="Bio" hint="Tell customers what makes your kitchen special" value={form.bio || ""} onChange={set("bio")} error={errors.bio} maxLength={300} rows={3} />
        <div className="flex gap-3 pt-2">
          <button type="button" className="btn-secondary flex-1" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" className="btn-primary flex-1" disabled={busy}>{busy ? <Spinner size={16} /> : "Save"}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Dashboard() {
  const { updateUser } = useAuth();
  const toast = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [editProfile, setEditProfile] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await partnerApi.me();
      setProfile(data.foodPartner);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const confirmDelete = async () => {
    setDeleteBusy(true);
    try {
      await foodApi.remove(deleting._id);
      setProfile((p) => {
        const foodItems = p.foodItems.filter((f) => f._id !== deleting._id);
        return { ...p, foodItems, stats: { ...p.stats, totalMeals: foodItems.length } };
      });
      toast.success("Video deleted");
      setDeleting(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleteBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Spinner size={28} />
      </div>
    );
  }
  if (error) return <ErrorState message={error} onRetry={load} />;

  const { stats, foodItems } = profile;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted">Dashboard</p>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{profile.name}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setEditProfile(true)} className="btn-secondary">
            <Icon name="edit" size={18} /> Edit profile
          </button>
          <Link to={`/food-partner/${profile._id}`} className="btn-secondary">
            <Icon name="store" size={18} /> View store
          </Link>
          <Link to="/create-food" className="btn-primary">
            <Icon name="plus" size={18} /> Upload video
          </Link>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard icon="video" label="Videos" value={formatCount(stats.totalMeals)} />
        <StatCard icon="eye" label="Views" value={formatCount(stats.totalViews)} />
        <StatCard icon="heart" label="Likes" value={formatCount(stats.totalLikes)} />
        <StatCard icon="bookmark" label="Saves" value={formatCount(stats.totalSaves)} />
        <StatCard icon="comment" label="Comments" value={formatCount(stats.totalComments)} />
      </div>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-bold">Your videos</h2>
        {foodItems.length === 0 ? (
          <div className="card">
            <EmptyState
              title="No videos yet"
              message="Short, appetising clips of your dishes help customers discover you."
              action={<Link to="/create-food" className="btn-primary">Upload your first video</Link>}
            />
          </div>
        ) : (
          <ul className="card divide-y divide-line overflow-hidden">
            {foodItems.map((f) => (
              <li key={f._id} className="flex items-center gap-4 p-3 sm:p-4">
                <Link to={`/watch/${f._id}`} className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg bg-surface-2">
                  <video src={`${f.video}#t=0.5`} muted preload="metadata" playsInline className="h-full w-full object-cover" />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-semibold">{f.name}</p>
                    {f.price !== undefined && f.price !== null && (
                      <span className="text-xs font-semibold text-primary">{formatPrice(f.price)}</span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted">
                    {f.category ? `#${f.category} · ` : ""}
                    {timeAgo(f.createdAt)}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/70">
                    <span className="flex items-center gap-1"><Icon name="eye" size={13} /> {formatCount(f.viewCount)}</span>
                    <span className="flex items-center gap-1"><Icon name="heart" size={13} /> {formatCount(f.likeCount)}</span>
                    <span className="flex items-center gap-1"><Icon name="bookmark" size={13} /> {formatCount(f.savesCount)}</span>
                    <span className="flex items-center gap-1"><Icon name="comment" size={13} /> {formatCount(f.commentCount)}</span>
                  </div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button onClick={() => setEditing(f)} className="rounded-lg p-2 text-muted hover:bg-white/5 hover:text-white" aria-label={`Edit ${f.name}`}>
                    <Icon name="edit" size={18} />
                  </button>
                  <button onClick={() => setDeleting(f)} className="rounded-lg p-2 text-muted hover:bg-red-500/10 hover:text-red-300" aria-label={`Delete ${f.name}`}>
                    <Icon name="trash" size={18} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <EditFoodModal
        item={editing}
        onClose={() => setEditing(null)}
        onSaved={(food) =>
          setProfile((p) => ({ ...p, foodItems: p.foodItems.map((f) => (f._id === food._id ? { ...f, ...food, foodPartner: f.foodPartner } : f)) }))
        }
      />
      <EditProfileModal
        open={editProfile}
        profile={profile}
        onClose={() => setEditProfile(false)}
        onSaved={(fp) => {
          setProfile((p) => ({ ...p, ...fp }));
          updateUser(fp);
        }}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this video?"
        message={`"${deleting?.name}" and all its likes, saves and comments will be permanently removed.`}
        confirmLabel="Delete"
        danger
        busy={deleteBusy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
