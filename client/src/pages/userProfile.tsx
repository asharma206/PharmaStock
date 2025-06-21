import * as React from "react";
import {
  Box,
  Typography,
  Paper,
  Divider,
  Stack,
  CircularProgress,
} from "@mui/material";
import { useUserApi } from "../api/user";

export default function UserProfilePage() {
  const [loading, setLoading] = React.useState(true);
  const [user, setUser] = React.useState<any>(null);
  const { getCurrentUser } = useUserApi();


  React.useEffect(() => {
    const loadUser = async () => {
      try {
        const profile = await getCurrentUser();
        setUser(profile);
      } catch {
        alert("Unable to load profile");
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  if (loading) return <CircularProgress />;

  return (
    <Box p={3}>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          User Profile
        </Typography>
        <Divider sx={{ my: 2 }} />
        <Stack spacing={1}>
          <Typography>
            <strong>Name:</strong> {user?.name || "-"}
          </Typography>
          <Typography>
            <strong>Email:</strong> {user?.email}
          </Typography>
          <Typography>
            <strong>Role:</strong> {user?.role}
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
}
