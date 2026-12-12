import { Navigate, Outlet, useLocation } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { AuthProvider, useAuth } from "../contexts/AuthContext";

function SessionShell() {
  const { currentUser, logout } = useAuth();
  const { pathname } = useLocation();

  if (currentUser && pathname === "/") {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <AppShell account={currentUser ? { email: currentUser.email, signOut: logout } : undefined} />
  );
}

export default function Session() {
  return (
    <AuthProvider>
      <SessionShell />
    </AuthProvider>
  );
}

export function PrivateRoute() {
  const { currentUser } = useAuth();
  return currentUser ? <Outlet /> : <Navigate to="/login" replace />;
}
