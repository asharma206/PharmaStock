import { Typography, Container, Box, Button } from "@mui/material";
import { useNavigate } from "react-router";
import { firebaseSignOut } from "../firebase/auth";
import { useSession } from "../SessionContext";

export default function PendingPage() {
  const navigate = useNavigate();
  const { setSession } = useSession();

  const handleLogout = async () => {
    await firebaseSignOut();
    setSession(null);
    navigate("/sign-in", { replace: true });
  };

  return (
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

        <Button
          variant="outlined"
          sx={{ mt: 4 }}
          onClick={handleLogout}
        >
          Log Out
        </Button>
      </Box>
    </Container>
  );
}
