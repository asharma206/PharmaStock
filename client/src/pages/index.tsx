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
      (new Date(m.expiryDate).getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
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

  const [loading, setLoading] = React.useState(true);
  const [lowStock, setLowStock] = React.useState<any[]>([]);
  const [nearExpiry, setNearExpiry] = React.useState<any[]>([]);
  const [totalMedicines, setTotalMedicines] = React.useState(0);
  const [alerts, setAlerts] = React.useState<any[]>([]);
  const [categoryData, setCategoryData] = React.useState<any[]>([]);
  const [expiryPie, setExpiryPie] = React.useState<any[]>([]);

  React.useEffect(() => {
    const loadData = async () => {
      try {
        const meds = await getAllMedicines();
        setTotalMedicines(meds.length);

        const lowStockMeds = meds.filter((m) => m.quantity < 10);
        setLowStock(lowStockMeds);

        const nearExpiryMeds = meds.filter(
          (m) =>
            new Date(m.expiryDate) <=
            new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        );
        setNearExpiry(nearExpiryMeds);

        setExpiryPie(computeExpiryPieData(nearExpiryMeds));

        const categoryMap: Record<string, number> = {};
        meds.forEach((m) => {
          categoryMap[m.category] = (categoryMap[m.category] || 0) + 1;
        });
        const pieData = Object.entries(categoryMap).map(([name, value]) => ({
          name,
          value,
        }));
        setCategoryData(pieData);

        const alertData = await getAllAlerts();
        setAlerts(alertData.filter((a) => a.status === "active"));
      } catch (err) {
        alert("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <PageContainer>
        <CircularProgress />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Typography variant="h4" gutterBottom>
        PharmaStock Dashboard
      </Typography>

      {/* Metric Cards */}
      <Grid container spacing={3} mt={1}>
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 2 }}>
            <Typography variant="subtitle2">Total Medicines</Typography>
            <Typography variant="h5">{totalMedicines}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 2 }}>
            <Typography variant="subtitle2">Low Stock</Typography>
            <Typography variant="h5">{lowStock.length}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 2 }}>
            <Typography variant="subtitle2">Near Expiry</Typography>
            <Typography variant="h5">{nearExpiry.length}</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} mt={2}>
        <Grid item xs={4} md={4} lg={4}>
          <Paper elevation={3} sx={{ p: 2, minHeight: 360 }}>
            <Typography variant="subtitle2" gutterBottom>
              Inventory by Category
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={100}
                    label
                  >
                    {categoryData.map((_, i) => (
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

        <Grid item xs={4} md={4} lg={4}>
          <Paper elevation={3} sx={{ p: 2, minHeight: 360 }}>
            <Typography variant="subtitle2" gutterBottom>
              Low Stock Medicines
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={lowStock}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="quantity" fill="#FF8042" />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={4} md={4} lg={4}>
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
          Active Alerts
        </Typography>
        {alerts.length === 0 ? <ListItem>No active alerts 🎉</ListItem> : alerts.length}
      </Box>
    </PageContainer>
  );
}
