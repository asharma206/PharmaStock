// src/pages/ForecastsPage.tsx
import * as React from "react";
import {
  Box,
  Typography,
  CircularProgress,
  Chip,
  Drawer,
  IconButton,
  Button,
} from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import CloseIcon from "@mui/icons-material/Close";
import { useForecastApi } from "../hooks/useForecastApi";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function ForecastsPage() {
  const [loading, setLoading] = React.useState(true);
  const [forecasts, setForecasts] = React.useState<any[]>([]);
  const [selected, setSelected] = React.useState<any | null>(null);
  const { getForecastSummary } = useForecastApi();

  React.useEffect(() => {
    const load = async () => {
      try {
        const data = await getForecastSummary();
        setForecasts(data);
      } catch (err) {
        alert("Failed to load forecasts");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const columns: GridColDef[] = [
    { field: "name", headerName: "Medicine", flex: 2, headerAlign: "left", width: 200 },
    { field: "next30dAvg", headerName: "30-Day Avg", type: "number", align: "left" , flex: 1, headerAlign: "left"},
    { field: "maxDay", headerName: "Peak Qty", align: "left" , flex: 1, headerAlign: "left"},
    { field: "minDay", headerName: "Min Qty", align: "left" , flex: 1, headerAlign: "left"},
    {
      field: "recommendedRestock",
      headerName: "Restock?",
      flex: 1,
      headerAlign: "left",
      renderCell: ({ value }) =>
        value ? <Chip label="Yes" color="error" /> : <Chip label="No" color="success" />,
    },
    {
      field: "actions",
      headerName: "Actions",
      align: "left",
      flex: 1,
      headerAlign: "left",
      renderCell: ({ row }) => (
        <Button variant="outlined" size="small" onClick={() => setSelected(row)}>
          View
        </Button>
      ),
    },
  ];

  return (
    <Box p={2}>
      <Typography variant="h5" gutterBottom>
        Forecast Summary
      </Typography>

      {loading ? (
        <CircularProgress />
      ) : (
        <DataGrid
          rows={forecasts.map((f, i) => ({ id: i, ...f }))}
          columns={columns}
          autoHeight
          disableRowSelectionOnClick
        />
      )}

      <Drawer anchor="right" open={!!selected} onClose={() => setSelected(null)}>
        <Box width={500} p={3}>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">Forecast for {selected?.name}</Typography>
            <IconButton onClick={() => setSelected(null)}>
              <CloseIcon />
            </IconButton>
          </Box>

          <Box height={300} mt={2}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={selected?.trend || []}>
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="qty" stroke="#1976d2" />
              </LineChart>
            </ResponsiveContainer>
          </Box>
        </Box>
      </Drawer>
    </Box>
  );
}
