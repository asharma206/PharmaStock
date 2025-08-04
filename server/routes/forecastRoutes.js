const express = require("express");
const ForecastController = require("../controllers/ForecastController");
const authenticateToken = require("../middleware/authMiddleware");
const router = express.Router();

router.get("/alerts", authenticateToken, ForecastController.generateAlertSummary);
router.get("/summary", authenticateToken, ForecastController.getSummary);
router.post("/bulk", ForecastController.bulkInsert);
router.get("/", authenticateToken, ForecastController.predictRestocking);

router.get("/:medicineId", authenticateToken, ForecastController.getForecastByMedicine);

module.exports = router;
