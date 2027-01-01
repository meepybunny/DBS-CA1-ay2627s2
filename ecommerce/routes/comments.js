const express = require("express");
const router = express.Router();
const commentsController = require("../controllers/commentsController");
const { verifyToken } = require("../middleware/auth");

// lets a logged-in member comment or reply
router.post("/create", verifyToken, commentsController.createComment);
// gets all comments for one review
router.get("/retrieve/:reviewId", verifyToken, commentsController.getComments);
// lets a logged-in member delete their own comment
router.delete("/delete", verifyToken, commentsController.deleteComment);

module.exports = router;