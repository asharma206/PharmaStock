const express = require("express");
const AlertController = require("../controllers/AlertController");
const authenticateToken = require("../middleware/authMiddleware");
const router = express.Router();

/**
 * @swagger
 * /alerts/low-stock:
 *   get:
 *     summary: Get low stock medicines
 *     tags: [Alerts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of low stock items
 */
router.get("/low-stock", authenticateToken, AlertController.lowStock);

/**
 * @swagger
 * /alerts/near-expiry:
 *   get:
 *     summary: Get near expiry medicines
 *     tags: [Alerts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of near expiry items
 */
router.get("/near-expiry", authenticateToken, AlertController.nearExpiry);



/**
 * @swagger
 * /alerts:
 *   get:
 *     summary: Get all alerts
 *     tags: [Alerts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all alerts from the database
 */
router.get("/", authenticateToken, AlertController.getAll);

/**
 * @swagger
 * /alerts/{id}:
 *   get:
 *     summary: Get a single alert by ID
 *     tags: [Alerts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Alert ID (MongoDB ObjectId)
 *     responses:
 *       200:
 *         description: Alert found
 *       404:
 *         description: Alert not found
 */
router.get("/:id", authenticateToken, AlertController.getOne);

/**
 * @swagger
 * /alerts/generate:
 *   post:
 *     summary: Generate low stock and near expiry alerts
 *     tags: [Alerts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Alerts generated successfully
 */
router.post("/generate", authenticateToken, AlertController.generateAlerts);

/**
 * @swagger
 * /alerts/{id}:
 *   put:
 *     summary: Acknowledge an alert
 *     tags: [Alerts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Alert ID to acknowledge
 *     responses:
 *       200:
 *         description: Alert acknowledged
 *       404:
 *         description: Alert not found
 */
router.put("/:id", authenticateToken, AlertController.acknowledge);

/**
 * @swagger
 * /alerts/{id}:
 *   delete:
 *     summary: Delete an alert
 *     tags: [Alerts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Alert ID to delete
 *     responses:
 *       200:
 *         description: Alert deleted successfully
 *       404:
 *         description: Alert not found
 */
router.delete("/:id", authenticateToken, AlertController.delete);


module.exports = router;
