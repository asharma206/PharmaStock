const express = require("express");
const SalesController = require("../controllers/SalesController");
const authenticateToken = require("../middleware/authMiddleware");
const authorizeAdmin = require("../middleware/authorizeAdmin");
const router = express.Router();


/**
 * @swagger
 * /sales:
 *   post:
 *     summary: Record a new medicine sale
 *     tags: [Sales]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               medicineId:
 *                 type: string
 *               quantitySold:
 *                 type: number
 *               saleDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Sale recorded
 */
router.post("/", authenticateToken, SalesController.recordSale);

/**
 * @swagger
 * /sales:
 *   get:
 *     summary: Get all sales history
 *     tags: [Sales]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sales data
 */
router.get("/", authenticateToken, SalesController.getSalesHistory);

/**
 * @swagger
 * /sales/summary/month:
 *   get:
 *     summary: Get sales summary for the current month
 *     tags: [Sales]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Summary of total units sold and most selling medicine
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalUnitsSold:
 *                   type: number
 *                   example: 147
 *                 mostSelling:
 *                   type: string
 *                   example: "Paracetamol"
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       500:
 *         description: Internal server error
 */
router.get(
  "/summary/month",
  authenticateToken,
  SalesController.getMonthlySummary,
);

/**
 * @swagger
 * /sales/summary/3months:
 *   get:
 *     summary: Get sales summary for the previous three months (excluding current)
 *     tags: [Sales]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Summary array of month and total units sold for the month
 *         content:
 *           application/json:
 *             
 */
router.get(
  "/summary/3months",
  authenticateToken,
  SalesController.getLast3MonthsSummary,
);


router.get("/export", SalesController.exportSales);

/**
 * @swagger
 * /sales/totalQuantitySold?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD:
 *   get:
 *     summary: Get Total Quantity Sold Over a Custom Date Range
 *     tags: [Sales]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Gets Total Quantity Sold Over a Custom Date Range
 *         content:
 *           application/json:
 *             
 */
router.get(
  "/totalQuantitySold",
  authenticateToken,
  SalesController.getTotalQuantitySold,
);

router.get("/topSelling",
  authenticateToken,
  SalesController.getTopSellingMedicines);

router.get("/dailySalesTrend",
  authenticateToken,
  SalesController.getDailySalesTrend);

router.get("/:id", authenticateToken, SalesController.getOne);
router.put("/:id", authenticateToken, SalesController.update);
router.delete("/:id", authenticateToken, SalesController.delete);


module.exports = router;
