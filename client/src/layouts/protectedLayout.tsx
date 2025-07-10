import * as React from "react";
import { useSession } from "../SessionContext";
import { Navigate, useLocation } from "react-router";
import LinearProgress from "@mui/material/LinearProgress";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session, loading } = useSession();
  const location = useLocation();

  const unprotectedRoutes = ["/sign-in", "/sign-up", "/account-pending"];
  const isPublic = unprotectedRoutes.includes(location.pathname);

  if (isPublic) {
    return <>{children}</>;
  }

  if (loading) return <LinearProgress />;

  if (!session) {
    return (
      <Navigate
        to={`/sign-in?callbackUrl=${encodeURIComponent(location.pathname)}`}
      />
    );
  }

  if (
    session.user.role === "pending" &&
    location.pathname !== "/account-pending"
  ) {
    return <Navigate to="/account-pending" />;
  }

  return <>{children}</>;
}
