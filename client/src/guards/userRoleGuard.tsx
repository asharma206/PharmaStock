import * as React from "react";
import { useSession } from "../SessionContext";
import { Navigate } from "react-router";

export default function RequireRole({
  allowedRoles,
  children,
}: {
  allowedRoles: string[];
  children: React.ReactNode;
}) {
  const { session, loading } = useSession();

  if (loading) return null;

  if (!session) return <Navigate to="/sign-in" />;
  if (session.user.role === "pending")
    return <Navigate to="/account-pending" />;
  if (!allowedRoles.includes(session.user.role || ""))
    return <Navigate to="/" />;

  return <>{children}</>;
}
