import { Link, Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

function ProtectedRoute() {
  const { isLoading, isAuthenticated, sessionVerificationFailed, retrySession } = useAuth();

  if (isLoading) {
    return <p role="status">Loading session...</p>;
  }

  if (sessionVerificationFailed) {
    return (
      <main>
        <section aria-labelledby="session-error-title">
          <h1 id="session-error-title">Unable to verify your session</h1>
          <p role="alert">Check your connection or browser storage settings and try again shortly.</p>
          <button type="button" disabled={isLoading} onClick={() => void retrySession()}>Retry</button>
          {" "}<Link to="/login" replace>Go to Login</Link>
        </section>
      </main>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
