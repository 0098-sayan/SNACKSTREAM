import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { Avatar, Icon } from "../../components/ui";

export default function Account() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.info("You've been signed out");
    navigate("/", { replace: true });
  };

  const row = "flex items-center gap-3 px-4 py-3.5 text-sm font-medium hover:bg-white/5";

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <div className="card flex flex-col items-center p-6 text-center">
        <Avatar name={user.fullName} size={72} />
        <h1 className="mt-3 text-xl font-bold">{user.fullName}</h1>
        <p className="text-sm text-muted">{user.email}</p>
        {user.createdAt && (
          <p className="mt-2 text-xs text-muted">
            Member since {new Date(user.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })}
          </p>
        )}
      </div>

      <div className="card mt-4 divide-y divide-line overflow-hidden">
        <Link to="/saved" className={row}>
          <Icon name="bookmark" size={20} className="text-accent" /> Saved videos
          <Icon name="back" size={16} className="ml-auto rotate-180 text-muted" />
        </Link>
        <Link to="/explore" className={row}>
          <Icon name="compass" size={20} className="text-primary" /> Explore dishes
          <Icon name="back" size={16} className="ml-auto rotate-180 text-muted" />
        </Link>
        <Link to="/food-partner/register" className={row}>
          <Icon name="store" size={20} className="text-secondary" /> Own a kitchen? Become a partner
          <Icon name="back" size={16} className="ml-auto rotate-180 text-muted" />
        </Link>
      </div>

      <button onClick={handleLogout} className="btn-danger mt-4 w-full">
        <Icon name="logout" size={18} /> Sign out
      </button>
    </div>
  );
}
