import { Typography, Container, Box } from "@mui/material";

export default function PendingPage() {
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
      </Box>
    </Container>
  );
}
