const express = require("express");
const router = express.Router();
const reviewsController = require("../controllers/reviewsController");
const { verifyToken } = require("../middleware/auth");
// lets a logged-in member create a review
router.post("/", verifyToken, reviewsController.createReview);
// lets a logged-in member update their own review
router.put("/:id", verifyToken, reviewsController.updateReview);
module.exports = router;