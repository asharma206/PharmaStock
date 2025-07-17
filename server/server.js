const express = require("express");
const cors = require("cors");
require("dotenv").config({ path: __dirname + "/.env" });
const mongoose = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const medicineRoutes = require("./routes/medicineRoutes");
const alertRoutes = require("./routes/alertRoutes");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger/swaggerConfig");
const salesRoutes = require("./routes/salesRoutes");
const forecastRoutes = require("./routes/forecastRoutes");
const userRoutes = require("./routes/userRoutes");
const app = express();
const alertScheduler = require("./jobs/alertScheduler");

app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/medicines", medicineRoutes);
app.use("/alerts", alertRoutes);
app.use("/sales", salesRoutes);
app.use("/forecast", forecastRoutes);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

console.log(`Connecting to MongoDB at ${process.env.PORT}`);

// Start the scheduled alert generator
alertScheduler.start();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`),
);
