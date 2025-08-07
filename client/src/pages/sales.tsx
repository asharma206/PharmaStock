import * as React from "react";
import {
    Box,
    Paper,
    Typography,
    Button,
    CircularProgress, Card, CardContent, Grid
} from "@mui/material";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from "recharts";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import { useSalesApi } from "../api/Sales";
import { Crud } from "@toolpad/core/Crud";
import { useSalesDataSource, salesCache, Sale } from "../data/sales";

export default function SalesPage() {
    const [startDate, setStartDate] = React.useState<Dayjs | null>(
        dayjs().subtract(30, "day")
    );
    const [endDate, setEndDate] = React.useState<Dayjs | null>(dayjs());
    const [loading, setLoading] = React.useState(true);
    const [totalQuantity, setTotalQuantity] = React.useState<number | null>(
        null
    );
    const [topMedicines, setTopMedicines] = React.useState<{ _id: string, totalQuantitySold: number }[]>([]);
    const [dailySalesTrend, setDailySalesTrend] = React.useState<{ _id: string, totalQuantitySold: number }[]>([]);


    const { getTotalQuantitySold, getTopSellingMedicines, getDailySalesTrend } = useSalesApi();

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

    const fetchTopSelling = async () => {
        if (!startDate || !endDate) return;

        setLoading(true);
        try {
            const data = await getTopSellingMedicines(
                startDate.toISOString(),
                endDate.toISOString()
            );
            setTopMedicines(data);
        } catch (error) {
            console.error("Failed to fetch top selling medicines", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchDailySalesTrend = async () => {
        if (!startDate || !endDate) return;

        setLoading(true);
        try {
            const data = await getDailySalesTrend(
                startDate.toISOString(),
                endDate.toISOString()
            );
            setDailySalesTrend(data);
        } catch (error) {
            console.error("Failed to fetch daily sales trend", error);
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => {
        fetchTotalQuantity();
        fetchTopSelling();
        fetchDailySalesTrend();

    }, []);

    const salesDataSource = useSalesDataSource();

    return (
        <Box p={3}>
            <Typography variant="h4" gutterBottom>
                Sales Overview
            </Typography>
            <Typography variant="h4" gutterBottom>

                <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <Box display="flex" alignItems="center" gap={4} mb={2}>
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
                        <Button variant="contained" onClick={() => { fetchTotalQuantity(); fetchTopSelling(); fetchDailySalesTrend(); }}>
                            Apply
                        </Button>
                    </Box>
                </LocalizationProvider>
            </Typography>

            <Grid container spacing={2}>
                <Grid size={1.2}>
                    <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
                        <Typography variant="h6" gutterBottom>
                            Total Sold
                        </Typography>

                        {loading ? (
                            <CircularProgress />
                        ) : (
                            <Typography variant="h3">
                                {totalQuantity !== null ? totalQuantity : "—"}
                            </Typography>
                        )}
                    </Paper>
                </Grid>
                <Grid size={10.8}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Top Selling Medicines
                            </Typography>
                            <ResponsiveContainer width="100%" height={200}>
                                <BarChart data={topMedicines}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="_id" />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="totalQuantitySold" fill="#1976d2" />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
            <Card sx={{ mt: 3 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Daily Sales Trend
                    </Typography>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={dailySalesTrend}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="_id" />
                            <YAxis />
                            <Tooltip />
                            <Line dataKey="totalQuantitySold" fill="#82ca9d" />
                        </LineChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            <Box mt={4}>
                <Crud<Sale>
                    dataSource={salesDataSource}
                    dataSourceCache={salesCache}
                    rootPath="/sales"
                    initialPageSize={10}
                    pageTitles={{
                        show: "Sale Record",
                        create: "New Sale",
                        edit: "Edit Sale",
                    }}
                />
            </Box>
        </Box>
    );
}