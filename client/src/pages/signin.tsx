"use client";
import * as React from "react";
import Alert from "@mui/material/Alert";
import LinearProgress from "@mui/material/LinearProgress";
import { SignInPage } from "@toolpad/core/SignInPage";
import { Navigate, useNavigate } from "react-router";
import { useSession, type Session } from "../SessionContext";
import { signInWithGoogle, signInWithCredentials } from "../firebase/auth";
import { useUserApi } from "../api/user";

export default function SignIn() {
  const { session, setSession, loading } = useSession();
  const navigate = useNavigate();
  const [authError, setAuthError] = React.useState<string | null>(null);
  const { syncUser } = useUserApi();
  if (loading) {
    return <LinearProgress />;
  }

  if (session) {
    return <Navigate to="/" />;
  }

  return (
    <SignInPage
      sx={{
        backgroundImage: "url('/background.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
      providers={[
        { id: "google", name: "Google" },
        { id: "credentials", name: "Credentials" },
      ]}
      signIn={async (provider, formData, callbackUrl) => {
        setAuthError(null);
        let result;

        try {
          if (provider.id === "google") {
            result = await signInWithGoogle();
          }

          if (provider.id === "credentials") {
            const email = formData?.get("email") as string;
            const password = formData?.get("password") as string;

            if (!email || !password) {
              return { error: "Email and password are required" };
            }

            result = await signInWithCredentials(email, password);
          }

          if (result?.success && result?.user) {
            const token = await result.user.getIdToken();
            const { user } = await syncUser(token);

            if (user.role === "pending") {
              navigate("/account-pending");
              return { error: "Your account is pending admin approval." };
            }

            const userSession: Session = {
              user: {
                name: result.user.displayName || user.name || "",
                email: result.user.email || user.email || "",
                image: result.user.photoURL || "",
                role: user.role || "",
              },
              token,
            };

            setSession(userSession);
            navigate(callbackUrl || "/", { replace: true });
            return {};
          }

          return { error: result?.error || "Failed to sign in" };
        } catch (error) {
          return {
            error: error instanceof Error ? error.message : "An error occurred",
          };
        }
      }}
    />
  );
}
