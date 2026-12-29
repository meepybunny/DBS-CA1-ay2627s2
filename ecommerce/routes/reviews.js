const express = require("express");
const router = express.Router();
const reviewsController = require("../controllers/reviewsController");
const { verifyToken } = require("../middleware/auth");
// allows user to create a review by product id
router.post('/',verifyToken,reviewsController.createReview);
// gets all reviews for the specific product by its product id
router.get("/", verifyToken, reviewsController.getAllReviewsByProductId);
router.put('/:id/updatedboard',verifyToken, reivewsController.updateReview);

module.exports = router;