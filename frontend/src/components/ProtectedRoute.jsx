import { Navigate, useLocation } from "react-router-dom";
import { ROLES, useAuth } from "../contexts/AuthContext";
import { FullPageLoader } from "./ui";

/** Requires a logged-in account, optionally of a specific role. */
export default function ProtectedRoute({ children, role }) {
  const { user, role: currentRole, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageLoader />;

  if (!user) {
    const loginPath = role === ROLES.PARTNER ? "/food-partner/login" : "/user/login";
    return <Navigate to={loginPath} replace state={{ from: location.pathname + location.search }} />;
  }

  if (role && currentRole !== role) {
    return <Navigate to={currentRole === ROLES.PARTNER ? "/dashboard" : "/"} replace />;
  }

  return children;
}

/** For login/register pages: bounce authenticated visitors to their home. */
export function GuestRoute({ children }) {
  const { user, role, loading } = useAuth();
  if (loading) return <FullPageLoader />;
  if (user) return <Navigate to={role === ROLES.PARTNER ? "/dashboard" : "/"} replace />;
  return children;
}
