import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../data/AuthContext";
import StatusScreen from "./ui/StatusScreen";

export function ProtectedRoute({ children }) {
  const { user, loading, authError, refreshAuth } = useAuth();
  const location = useLocation();

  if (loading) {
    return <StatusScreen loading title="در حال بررسی نشست کاربر..." />;
  }

  if (authError && !user) {
    return (
      <StatusScreen
        title="ارتباط با سرور برقرار نشد"
        description={authError}
        actionLabel="تلاش دوباره"
        onAction={refreshAuth}
      />
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  return children;
}

export function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <StatusScreen loading title="در حال بررسی نشست کاربر..." />;
  }

  if (user) {
    const from = location.state?.from;
    const target = from
      ? `${from.pathname ?? ""}${from.search ?? ""}${from.hash ?? ""}`
      : "/dashboard";

    return <Navigate to={target || "/dashboard"} replace />;
  }

  return children;
}
