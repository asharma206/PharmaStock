const express = require('express');
const MedicineController = require('../controllers/MedicineController');
const authenticateToken = require('../middleware/authMiddleware');
const router = express.Router();

/**
 * @swagger
 * /medicines:
 *   get:
 *     summary: Get all medicines
 *     tags: [Medicines]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Medicine list
 */
router.get('/', authenticateToken, MedicineController.getAll);

/**
 * @swagger
 * /medicines:
 *   post:
 *     summary: Add a medicine
 *     tags: [Medicines]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Medicine created
 */
router.post('/', authenticateToken, MedicineController.create);

/**
 * @swagger
 * /medicines/{id}:
 *   put:
 *     summary: Update a medicine
 *     tags: [Medicines]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Medicine updated
 */
router.put('/:id', authenticateToken, MedicineController.update);

/**
 * @swagger
 * /medicines/{id}:
 *   delete:
 *     summary: Delete a medicine
 *     tags: [Medicines]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     responses:
 *       200:
 *         description: Medicine deleted
 */
router.delete('/:id', authenticateToken, MedicineController.delete);

module.exports = router;