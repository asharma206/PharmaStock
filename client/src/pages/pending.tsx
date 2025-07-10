import {
  Typography,
  Container,
  Box,
  Button,
  LinearProgress,
} from "@mui/material";
import { Navigate, useNavigate } from "react-router";
import { firebaseSignOut } from "../firebase/auth";
import { useSession } from "../SessionContext";

const PendingOnlyRoute = ({ children }: { children: React.ReactNode }) => {
  const { session, loading } = useSession();

  if (loading) return <LinearProgress />;

  if (!session) {
    return <Navigate to="/sign-in" />;
  }

  if (session.user.role !== "pending") {
    return <Navigate to="/" />;
  }

  return <>{children}</>;
};

export default function PendingPage() {
  const navigate = useNavigate();
  const { setSession } = useSession();

  const handleLogout = async () => {
    await firebaseSignOut();
    setSession(null);
    navigate("/sign-in", { replace: true });
  };

  return (
    <PendingOnlyRoute>
      <Container maxWidth="sm">
        <Box mt={8} textAlign="center">
          <Typography variant="h4" gutterBottom>
            Account Under Review
          </Typography>
          <Typography variant="body1">
            Your account has been created and is pending approval by an admin.
          </Typography>
          <Typography variant="body2" sx={{ mt: 2 }}>
            You will be notified once your account is activated.
          </Typography>

          <Button variant="outlined" sx={{ mt: 4 }} onClick={handleLogout}>
            Log Out
          </Button>
        </Box>
      </Container>
    </PendingOnlyRoute>
  );
}
