import { useEffect } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";
import { initials } from "../../lib/format";

export { default as Icon } from "./Icon";

export function Spinner({ size = 24, className = "" }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block animate-spin rounded-full border-2 border-white/20 border-t-white ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

export function FullPageLoader({ label = "Loading" }) {
  return (
    <div className="flex h-screen-safe flex-col items-center justify-center gap-4 bg-ink">
      <Logo size={44} withText={false} />
      <Spinner size={22} />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function Logo({ size = 36, withText = true, className = "" }) {
  return (
    <Link to="/" className={`flex items-center gap-2.5 ${className}`} aria-label="SnackStream home">
      <span
        className="flex items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary shadow-lg shadow-primary/30"
        style={{ width: size, height: size }}
      >
        <Icon name="play" size={size * 0.45} filled strokeWidth={0} className="ml-0.5 text-white" />
      </span>
      {withText && (
        <span className="text-xl font-extrabold tracking-tight">
          Snack<span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Stream</span>
        </span>
      )}
    </Link>
  );
}

export function Avatar({ name, size = 40, className = "" }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary font-bold text-white ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

export function EmptyState({ icon = "video", title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-white/40">
        <Icon name={icon} size={30} />
      </div>
      <h2 className="text-lg font-bold">{title}</h2>
      {message && <p className="mt-1.5 max-w-sm text-sm text-muted">{message}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 text-red-400">
        <Icon name="alert" size={30} />
      </div>
      <h2 className="text-lg font-bold">Something went wrong</h2>
      <p className="mt-1.5 max-w-sm text-sm text-muted">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary mt-6">
          Try again
        </button>
      )}
    </div>
  );
}

/** Accessible modal / bottom sheet. */
export function Modal({ open, onClose, title, children, variant = "center", labelledBy }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  const sheet = variant === "sheet";
  return (
    <div
      className={`fade-in fixed inset-0 z-[80] flex bg-black/70 backdrop-blur-sm ${sheet ? "items-end justify-center sm:items-center" : "items-center justify-center p-4"}`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-label={labelledBy ? undefined : title}
        className={
          sheet
            ? "sheet-up flex max-h-[80dvh] w-full max-w-lg flex-col rounded-t-3xl border border-line bg-surface sm:rounded-3xl"
            : "w-full max-w-md rounded-3xl border border-line bg-surface p-6 shadow-2xl"
        }
      >
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", danger, busy, onConfirm, onClose }) {
  return (
    <Modal open={open} onClose={busy ? undefined : onClose} title={title}>
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mt-2 text-sm text-muted">{message}</p>
      <div className="mt-6 flex gap-3">
        <button className="btn-secondary flex-1" onClick={onClose} disabled={busy}>
          Cancel
        </button>
        <button className={`${danger ? "btn-danger" : "btn-primary"} flex-1`} onClick={onConfirm} disabled={busy}>
          {busy ? <Spinner size={16} /> : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function LoginPrompt({ reason, onClose }) {
  const verb = { like: "like videos", save: "save videos", comment: "join the conversation" }[reason] || "continue";
  return (
    <Modal open={Boolean(reason)} onClose={onClose} title="Sign in required">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
          <Icon name={reason === "save" ? "bookmark" : reason === "comment" ? "comment" : "heart"} size={26} filled={reason !== "comment"} />
        </div>
        <h2 className="text-xl font-bold">Sign in to {verb}</h2>
        <p className="mt-2 text-sm text-muted">Create a free account to build your collection of favourite bites.</p>
        <div className="mt-6 flex flex-col gap-2.5">
          <Link to="/user/login" state={{ from: window.location.pathname }} className="btn-primary" onClick={onClose}>
            Sign in
          </Link>
          <Link to="/user/register" className="btn-secondary" onClick={onClose}>
            Create account
          </Link>
          <button onClick={onClose} className="btn-ghost">
            Not now
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function StatCard({ icon, label, value }) {
  return (
    <div className="card flex items-center gap-3 p-4">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
        <Icon name={icon} size={20} />
      </span>
      <div className="min-w-0">
        <div className="text-xl font-bold leading-tight">{value}</div>
        <div className="truncate text-xs font-medium text-muted">{label}</div>
      </div>
    </div>
  );
}
