import * as React from "react";
import {
  Container,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress,
} from "@mui/material";
import { useNavigate } from "react-router";
import { signUpWithCredentials } from "../firebase/auth";
import { useSession } from "../SessionContext";
import { useUserApi } from "../api/user";

export default function SignUpPage() {
  const { setSession, loading } = useSession();
  const { syncUser } = useUserApi();
  const navigate = useNavigate();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const { success, user, error } = await signUpWithCredentials(email, password);

    if (!success || !user) {
      setError(error || "Sign-up failed.");
      setSubmitting(false);
      return;
    }

    const token = await user.getIdToken();

    setSession({
      user: {
        name: user.displayName || "",
        email: user.email || "",
        image: user.photoURL || "",
      },
      token,
    });

    navigate("/");
  };

  if (loading) return <CircularProgress />;

  return (
    <Container maxWidth="xs">
      <Box mt={8} p={4} boxShadow={3} borderRadius={2}>
        <Typography variant="h5" align="center" gutterBottom>
          Sign Up
        </Typography>
        <Typography variant="body2" align="center" gutterBottom>
          Create your PharmaStock account
        </Typography>
        {error && <Alert severity="error">{error}</Alert>}
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField
            label="Email"
            type="email"
            fullWidth
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextField
            label="Password"
            type="password"
            fullWidth
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button type="submit" variant="contained" fullWidth disabled={submitting}>
            {submitting ? "Signing Up..." : "Sign Up"}
          </Button>
        </Box>
      </Box>
    </Container>
  );
}
