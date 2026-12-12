import { Navigate, Outlet, useLocation } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { useAuth } from "../contexts/AuthContext";

export function SessionShell() {
  const session = useAuth();
  const { pathname } = useLocation();

  if (session?.currentUser && pathname === "/") {
    return <Navigate to="/dashboard" replace />;
  }

  const account = session?.currentUser
    ? { email: session.currentUser.email, signOut: session.logout }
    : undefined;
  return <AppShell account={account} />;
}

export function PrivateRoute() {
  const session = useAuth();
  if (!session) return <p role="status">Loading account…</p>;
  return session.currentUser
    ? <Outlet key={session.currentUser.uid} />
    : <Navigate to="/login" replace />;
}
