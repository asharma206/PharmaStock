const express = require('express');
const AlertController = require('../controllers/AlertController');
const authenticateToken = require('../middleware/authMiddleware');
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
router.get('/low-stock', authenticateToken, AlertController.lowStock);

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
router.get('/near-expiry', authenticateToken, AlertController.nearExpiry);

module.exports = router;