import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Avatar, Icon, Logo } from "./ui";

function UserMenu() {
  const { user, isPartner, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const toast = useToast();
  const name = user.fullName || user.name || "Account";

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    toast.info("You've been signed out");
    navigate("/", { replace: true });
  };

  const item = "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/80 hover:bg-white/5 hover:text-white";

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full border border-white/10 bg-black/30 p-1 pr-3 backdrop-blur-md hover:bg-black/50"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <Avatar name={name} size={32} />
        <span className="hidden max-w-[10rem] truncate text-sm font-semibold sm:block">{name}</span>
        <Icon name="back" size={16} className={`transition-transform ${open ? "rotate-90" : "-rotate-90"}`} />
      </button>
      {open && (
        <div role="menu" className="fade-in absolute right-0 top-full mt-2 w-64 rounded-2xl border border-line bg-surface p-2 shadow-2xl">
          <div className="px-3 py-2.5">
            <p className="truncate font-semibold">{name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
            <span className="mt-1.5 inline-block rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-semibold text-primary">
              {isPartner ? "Food partner" : "Customer"}
            </span>
          </div>
          <div className="my-1 h-px bg-line" />
          {isPartner ? (
            <>
              <Link role="menuitem" to="/dashboard" className={item} onClick={() => setOpen(false)}>
                <Icon name="chart" size={18} /> Dashboard
              </Link>
              <Link role="menuitem" to={`/food-partner/${user._id}`} className={item} onClick={() => setOpen(false)}>
                <Icon name="store" size={18} /> View my store
              </Link>
              <Link role="menuitem" to="/create-food" className={item} onClick={() => setOpen(false)}>
                <Icon name="upload" size={18} /> Upload video
              </Link>
            </>
          ) : (
            <>
              <Link role="menuitem" to="/saved" className={item} onClick={() => setOpen(false)}>
                <Icon name="bookmark" size={18} /> Saved
              </Link>
              <Link role="menuitem" to="/account" className={item} onClick={() => setOpen(false)}>
                <Icon name="user" size={18} /> Account
              </Link>
            </>
          )}
          <div className="my-1 h-px bg-line" />
          <button role="menuitem" onClick={handleLogout} className={`${item} text-red-300 hover:text-red-200`}>
            <Icon name="logout" size={18} /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export default function Header({ overlay = false }) {
  const { user, isPartner, isUser } = useAuth();

  const link = ({ isActive }) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
      isActive ? "bg-white/10 text-white" : "text-white/70 hover:text-white"
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 h-16 ${
        overlay
          ? "bg-transparent md:border-b md:border-line md:bg-ink/85 md:backdrop-blur-xl"
          : "border-b border-line bg-ink/85 backdrop-blur-xl"
      }`}
    >
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4">
        <Logo size={34} className={overlay ? "drop-shadow-lg" : ""} />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <NavLink to="/" end className={link}>Home</NavLink>
          <NavLink to="/explore" className={link}>Explore</NavLink>
          {isUser && <NavLink to="/saved" className={link}>Saved</NavLink>}
          {isPartner && <NavLink to="/dashboard" className={link}>Dashboard</NavLink>}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/explore"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/30 backdrop-blur-md hover:bg-black/50 md:hidden"
            aria-label="Search"
          >
            <Icon name="search" size={20} />
          </Link>
          {isPartner && (
            <Link to="/create-food" className="btn-primary hidden px-4 py-2 md:inline-flex">
              <Icon name="plus" size={18} /> Upload
            </Link>
          )}
          {user ? (
            <UserMenu />
          ) : (
            <>
              <Link to="/user/login" className="btn-ghost hidden px-4 py-2 sm:inline-flex">Sign in</Link>
              <Link to="/register" className="btn-primary px-4 py-2">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
