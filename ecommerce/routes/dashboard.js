const express = require("express");
const router = express.Router();
const dashboardController = require("../controllers/dashboardController");
const { verifyToken, verifyAdmin } = require("../middleware/auth");

// only a logged-in admin can see the sales summary
router.get("/salesOrderSummary", verifyToken, verifyAdmin, dashboardController.getSaleOrderSummary);

module.exports = router;