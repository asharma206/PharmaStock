const express = require("express");
const ForecastController = require("../controllers/ForecastController");
const authenticateToken = require("../middleware/authMiddleware");
const router = express.Router();

/**
 * @swagger
 * /forecast:
 *   get:
 *     summary: Predict restocking needs
 *     tags: [Forecasting]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Restocking predictions based on sales data
 */
router.get("/", authenticateToken, ForecastController.predictRestocking);

/**
 * @swagger
 * /forecast/alerts:
 *   get:
 *     summary: Get all inventory alerts (low stock, near expiry, restocking needed)
 *     tags: [Forecasting]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Alert data for dashboard use
 */
router.get(
  "/alerts",
  authenticateToken,
  ForecastController.generateAlertSummary,
);

router.post("/bulk", ForecastController.bulkInsert);
router.get("/:medicineId", ForecastController.getForecastByMedicine);

module.exports = router;
