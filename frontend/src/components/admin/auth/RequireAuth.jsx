import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./useAuth";

export default function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Don't decide anything until the session check finishes, otherwise a valid
  // logged-in user sees the login page flash on every refresh.
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-page">
        <p className="text-sm" role="status">
          Checking your session…
        </p>
      </div>
    );
  }

  if (!user) {
    // `replace` keeps the guarded URL out of history; `state.from` lets the
    // login page send them back where they were headed
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return children;
}
