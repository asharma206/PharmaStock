import * as React from "react";
import {
  Box,
  Paper,
  Typography,
  Button,
  CircularProgress,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import { useSalesApi } from "../api/Sales";

export default function SalesPage() {
  const [startDate, setStartDate] = React.useState<Dayjs | null>(
    dayjs().subtract(30, "day")
  );
  const [endDate, setEndDate] = React.useState<Dayjs | null>(dayjs());
  const [loading, setLoading] = React.useState(true);
  const [totalQuantity, setTotalQuantity] = React.useState<number | null>(
    null
  );

  const { getTotalQuantitySold } = useSalesApi();

  const fetchTotalQuantity = async () => {
    if (!startDate || !endDate) return;

    setLoading(true);
    try {
      const data = await getTotalQuantitySold(
        startDate.toISOString(),
        endDate.toISOString()
      );
      setTotalQuantity(data.totalQuantity);
    } catch (error) {
      console.error("Failed to fetch total quantity", error);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchTotalQuantity();
  }, []);

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Sales Overview
      </Typography>

      <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Total Quantity Sold (Custom Date Range)
        </Typography>

        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <Box display="flex" alignItems="center" gap={2} mb={2}>
            <DatePicker
              label="Start Date"
              value={startDate}
              onChange={(newValue) => setStartDate(newValue)}
            />
            <DatePicker
              label="End Date"
              value={endDate}
              onChange={(newValue) => setEndDate(newValue)}
            />
            <Button variant="contained" onClick={fetchTotalQuantity}>
              Apply
            </Button>
          </Box>
        </LocalizationProvider>

        {loading ? (
          <CircularProgress />
        ) : (
          <Typography variant="h3">
            {totalQuantity !== null ? totalQuantity : "—"}
          </Typography>
        )}
      </Paper>
    </Box>
  );
}
