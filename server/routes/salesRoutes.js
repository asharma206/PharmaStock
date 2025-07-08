const express = require("express");
const SalesController = require("../controllers/SalesController");
const authenticateToken = require("../middleware/authMiddleware");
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

module.exports = router;
