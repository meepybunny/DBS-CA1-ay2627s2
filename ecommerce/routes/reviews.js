const express = require("express");
const router = express.Router();
const reviewsController = require("../controllers/reviewsController");
const { verifyToken } = require("../middleware/auth");
// lets a logged-in member create a review
router.post("/", verifyToken, reviewsController.createReview);
// lets a logged-in member update their own review
router.put("/:id", verifyToken, reviewsController.updateReview);
// lets a logged in member retrieve all their reviews
router.get("/retrieve/all", verifyToken, reviewsController.getMyReviews);
// lets a logged-in member delete their own review
router.delete("/:id", verifyToken, reviewsController.deleteReview);
module.exports = router;