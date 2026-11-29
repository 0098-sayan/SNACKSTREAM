import { NavLink } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Icon } from "./ui";

function Tab({ to, icon, label, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] font-semibold transition-colors ${
          isActive ? "text-white" : "text-white/50 hover:text-white/80"
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon name={icon} size={24} filled={isActive && icon !== "search" && icon !== "chart"} strokeWidth={isActive ? 2.2 : 2} />
          <span>{label}</span>
        </>
      )}
    </NavLink>
  );
}

export default function BottomNav() {
  const { isUser, isPartner } = useAuth();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-ink/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
      aria-label="Bottom"
    >
      <div className="mx-auto flex h-16 max-w-md items-stretch px-2">
        <Tab to="/" end icon="home" label="Home" />
        <Tab to="/explore" icon="search" label="Explore" />
        {isPartner && (
          <NavLink
            to="/create-food"
            className="flex flex-1 items-center justify-center"
            aria-label="Upload video"
          >
            <span className="flex h-10 w-14 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-secondary shadow-lg shadow-primary/30">
              <Icon name="plus" size={24} strokeWidth={2.5} />
            </span>
          </NavLink>
        )}
        {isUser && <Tab to="/saved" icon="bookmark" label="Saved" />}
        {isUser && <Tab to="/account" icon="user" label="Account" />}
        {isPartner && <Tab to="/dashboard" icon="chart" label="Dashboard" />}
        {!isUser && !isPartner && <Tab to="/user/login" icon="user" label="Sign in" />}
      </div>
    </nav>
  );
}
