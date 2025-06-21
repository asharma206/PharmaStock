import { Button, Box } from "@mui/material";
import { useParams } from "react-router";
import { alertCache, useAlertDataSource } from "../data/alert";
import { Alert } from "../data/alert";
import { Crud } from "@toolpad/core/Crud";
import { DataSourceCache } from "@toolpad/core/Crud";
import { DataSource } from "@toolpad/core/Crud";
import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
} from "@mui/material";
import { useAlertApi } from "../api/alert";

export default function AlertsCrudPage() {
  const { alertId } = useParams();
  const dataSource = useAlertDataSource();
  const { generateAlerts } = useAlertApi();

  const { getAllAlerts, acknowledgeAlert } = useAlertApi();
  const [alerts, setAlerts] = React.useState<Alert[]>([]);
  const [loading, setLoading] = React.useState(true);

  const handleGenerate = async () => {
    try {
      await generateAlerts();
      alert("Alerts generated successfully!");
    } catch (err) {
      alert("Failed to generate alerts.");
    }
  };

  const fetchAlerts = async () => {
    try {
      const data = await getAllAlerts();
      setAlerts(data);
    } catch (err) {
      alert("Failed to load alerts");
    } finally {
      setLoading(false);
    }
  };

  const handleAcknowledge = async (id: string) => {
    try {
      await acknowledgeAlert(id);
      await fetchAlerts();
    } catch {
      alert("Failed to acknowledge alert");
    }
  };

  React.useEffect(() => {
    fetchAlerts();
  }, []);

  if (loading) return <Typography>Loading alerts...</Typography>;

  return (
    <>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        p={2}
      >
        <Typography variant="h5" gutterBottom>
          Alerts
        </Typography>
        <Button variant="contained" onClick={handleGenerate}>
          Generate Alerts
        </Button>
      </Box>
      <Box p={2}>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Type</TableCell>
                <TableCell>Medicine</TableCell>
                <TableCell>Message</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Triggered At</TableCell>
                <TableCell>Acknowledged At</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {alerts.map((alert) => (
                <TableRow key={alert._id}>
                  <TableCell>{alert.type}</TableCell>
                  <TableCell>
                    {typeof alert.medicineId === "object"
                      ? alert.medicineId.name
                      : alert.medicineId}
                  </TableCell>
                  <TableCell>{alert.message}</TableCell>
                  <TableCell>{alert.status}</TableCell>
                  <TableCell>
                    {new Date(alert.triggeredAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {alert.acknowledgedAt
                      ? new Date(alert.acknowledgedAt).toLocaleDateString()
                      : "-"}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outlined"
                      size="small"
                      disabled={alert.status === "acknowledged"}
                      onClick={() => handleAcknowledge(alert._id)}
                    >
                      Acknowledge
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {alerts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    No alerts to show.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </>
  );
}
