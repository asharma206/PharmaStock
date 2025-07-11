import * as React from "react";
import {
  Typography,
  Box,
  Grid,
  Paper,
  CircularProgress,
  List,
  ListItem,
  Divider,
} from "@mui/material";
import { PageContainer } from "@toolpad/core/PageContainer";
import { useMedicineApi } from "../api/medicine";
import { useAlertApi } from "../api/alert";
import { useSalesApi } from "../api/Sales";
import {
  PieChart,
  Pie,
  BarChart,
  Bar,
  Cell,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Legend,
  LineChart, 
  Line,
  CartesianGrid,
} from "recharts";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#AA6AFF"];

function computeExpiryPieData(meds: any[]) {
  const today = new Date();
  const buckets: Record<string, number> = {
    "0-7d": 0,
    "8-15d": 0,
    "16-30d": 0,
  };

  meds.forEach((m) => {
    const daysLeft = Math.ceil(
      (new Date(m.expiryDate).getTime() - today.getTime()) /
        (1000 * 60 * 60 * 24),
    );
    if (daysLeft <= 7) buckets["0-7d"] += 1;
    else if (daysLeft <= 15) buckets["8-15d"] += 1;
    else if (daysLeft <= 30) buckets["16-30d"] += 1;
  });

  return Object.entries(buckets).map(([name, value]) => ({ name, value }));
}

export default function HomePage() {
  const { getAllMedicines } = useMedicineApi();
  const { getAllAlerts } = useAlertApi();
  const { getMonthlySummary } = useSalesApi();
  const { getLast3MonthsSummary } = useSalesApi();

  const [loading, setLoading] = React.useState(true);
  const [lowStock, setLowStock] = React.useState<any[]>([]);
  const [nearExpiry, setNearExpiry] = React.useState<any[]>([]);
  const [totalMedicines, setTotalMedicines] = React.useState(0);
  const [alerts, setAlerts] = React.useState<any[]>([]);
  const [categoryData, setCategoryData] = React.useState<any[]>([]);
  const [expiryPie, setExpiryPie] = React.useState<any[]>([]);
  const [outOfStock, setOutOfStock] = React.useState<any[]>([]);
  const [summary, setSummary] = React.useState<{
    totalUnitsSold: number;
    mostSelling: string | null;
  } | null>(null);
  const [salesTrend, setSalesTrend] = React.useState<any[]>([]);

  React.useEffect(() => {
    const loadData = async () => {
      try {
        const meds = await getAllMedicines();
        setTotalMedicines(meds.length);

        const outOfStockMeds = meds.filter((m) => m.quantity === 0);
        setOutOfStock(outOfStockMeds);

        const lowStockMeds = meds.filter((m) => m.quantity < 10);
        setLowStock(lowStockMeds);

        const nearExpiryMeds = meds.filter(
          (m) =>
            new Date(m.expiryDate) <=
            new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        );
        setNearExpiry(nearExpiryMeds);

        setExpiryPie(computeExpiryPieData(nearExpiryMeds));

        const categoryMap: Record<string, number> = {};
        meds.forEach((m) => {
          categoryMap[m.category] = (categoryMap[m.category] || 0) + 1;
        });
        const barData = Object.entries(categoryMap).map(([name, value]) => ({
          name,
          value,
        }));
        setCategoryData(barData);

        const alertData = await getAllAlerts();
        setAlerts(alertData.filter((a) => a.status === "active"));

        const data = await getLast3MonthsSummary();
        const salesTrendData = data.summary.map(item => ({
          name: item.month,
          pv: item.totalQuantitySold,
        }));
        setSalesTrend(salesTrendData);
      } catch (err) {
        alert("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  React.useEffect(() => {
    getMonthlySummary()
      .then(setSummary)
      .catch(() => alert("Could not load monthly summary"));
  }, []);

  if (loading) {
    return (
      <PageContainer>
        <CircularProgress />
      </PageContainer>
    );
  }

  return (
    <PageContainer sx={{ maxWidth: "unset !important" }}>
      {/* Metric Cards */}
      <Grid container spacing={3} mt={1}>
        <Grid item size={4}>
          <Paper elevation={3} sx={{ p: 2 }}>
            <Typography variant="subtitle1">This month's summary</Typography>
            <Box display="flex" gap={10}>
              <Box display="flex" alignItems="center" gap={1}>
                <Typography variant="subtitle2">Total units sold</Typography>
                <Typography variant="h5">
                  {summary?.totalUnitsSold ?? 0}
                </Typography>
              </Box>
              <Box display="flex" alignItems="center" gap={1}>
                <Typography variant="subtitle2">Most selling</Typography>
                <Typography variant="h5">
                  {summary?.mostSelling ?? "—"}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
        <Grid item size={2}>
          <Paper elevation={3} sx={{ p: 2 }}>
            <Typography variant="subtitle2">Total Medicines</Typography>
            <Typography variant="h5">{totalMedicines}</Typography>
          </Paper>
        </Grid>
        <Grid item size={2}>
          <Paper elevation={3} sx={{ p: 2 }}>
            <Typography variant="subtitle2">Low Stock</Typography>
            <Typography variant="h5">{lowStock.length}</Typography>
          </Paper>
        </Grid>

        <Grid item size={2}>
          <Paper elevation={3} sx={{ p: 2 }}>
            <Typography variant="subtitle2">Out of Stock</Typography>
            <Typography variant="h5">{outOfStock.length}</Typography>
          </Paper>
        </Grid>
        <Grid item size={2}>
          <Paper elevation={3} sx={{ p: 2 }}>
            <Typography variant="subtitle2">Active Alerts</Typography>
            <Typography variant="h5">{alerts.length}</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} mt={2}>
        <Grid item size={4}>
          <Paper elevation={3} sx={{ p: 2, height: 360 }}>
            <Typography variant="subtitle2" gutterBottom>
              Sales Trend
            </Typography>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={salesTrend}
                margin={{
                  top: 5,
                  right: 30,
                  left: 20,
                  bottom: 20,
                }}
              >
                <CartesianGrid stroke="#e0e0e0" strokeDasharray="3 3" />
                <XAxis dataKey="name" stroke="#555" />
                <YAxis stroke="#555" />
                <Tooltip
                  contentStyle={{ backgroundColor: "#fff", border: "1px solid #ccc" }}
                  labelStyle={{ color: "#333", fontWeight: 500 }}
                />
                <Legend
                  layout="horizontal"
                  verticalAlign="bottom"
                  align="center"
                />
                <Line
                  type="monotone"
                  dataKey="pv"
                  name="Units Sold"
                  stroke="#1976d2"
                  strokeWidth={3}
                  dot={{ stroke: "#1976d2", strokeWidth: 2, fill: "#fff" }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item size={4}>
          <Paper elevation={3} sx={{ p: 2, minHeight: 360 }}>
            <Typography variant="subtitle2" gutterBottom>
              Low Stock Medicines
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={lowStock}>
                  <XAxis dataKey="name" hide />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="quantity" fill="#FF8042" />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        <Grid item size={4}>
          <Paper elevation={3} sx={{ p: 2, minHeight: 360 }}>
            <Typography variant="subtitle2" gutterBottom>
              Near Expiry Medicines (0-30 Days)
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expiryPie}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={100}
                    label
                  >
                    {expiryPie.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <Box mt={4}>
        <Typography variant="h6" gutterBottom>
          Out of Stock Medicines
        </Typography>
        <Paper variant="outlined">
          <List dense>
            {outOfStock.length === 0 ? (
              <ListItem>No active alerts 🎉</ListItem>
            ) : (
              outOfStock.map((alert) => (
                <React.Fragment key={alert._id}>
                  <ListItem>{alert.name}</ListItem>
                  <Divider />
                </React.Fragment>
              ))
            )}
          </List>
        </Paper>
      </Box>
    </PageContainer>
  );
}
