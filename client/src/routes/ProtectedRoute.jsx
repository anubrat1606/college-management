import { Navigate, useLocation } from "react-router-dom";
import { useAuth, HOME_BY_ROLE } from "../context/AuthContext.jsx";

// Guards a route: must be authenticated, and (optionally) hold an allowed role.
export default function ProtectedRoute({ allow, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

  if (allow && !allow.includes(user.role)) {
    // authenticated but wrong role -> bounce to their own home
    return <Navigate to={HOME_BY_ROLE[user.role] || "/login"} replace />;
  }
  return children;
}
