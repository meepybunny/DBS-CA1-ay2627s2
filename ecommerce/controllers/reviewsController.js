const reviewsModel = require("../models/reviewsModel");

// P0001 = an error message from my own stored procedures
const handleError = (res, error) => {
  console.error(error);
  if (error.code === "P0001") {
    return res.status(400).json({ success: false, message: error.message });
  }
  res.status(500).json({ success: false, message: "Something went wrong" });
};

const createReview = async (req, res) => {
  const { productId, rating, reviewText } = req.body;
  try {
    await reviewsModel.createReview(req.user.id, productId, rating, reviewText);
    res.status(201).json({ success: true, message: "Review created successfully" });
  } catch (error) {
    handleError(res, error);
  }
};

const getMyReviews = async (req, res) => {
  try {
    const reviews = await reviewsModel.getReviewsByMemberId(req.user.id);
    res.status(200).json({ success: true, reviews });
  } catch (error) {
    handleError(res, error);
  }
};

const updateReview = async (req, res) => {
  const { rating, reviewText } = req.body;
  try {
    await reviewsModel.updateReview(req.user.id, req.params.id, rating, reviewText);
    res.status(200).json({ success: true, message: "Review updated successfully" });
  } catch (error) {
    handleError(res, error);
  }
};

const deleteReview = async (req, res) => {
  try {
    await reviewsModel.deleteReview(req.user.id, req.params.id);
    res.status(200).json({ success: true, message: "Review deleted successfully" });
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = { createReview, getMyReviews, updateReview, deleteReview };
