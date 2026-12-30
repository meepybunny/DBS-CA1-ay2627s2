const reviewsModel = require("../models/reviewsModel");

const createReview = async (req, res) => {
  const { productId, rating, reviewText } = req.body;
  const memberId = req.user.id;

  try {
    await reviewsModel.createReview(memberId, productId, rating, reviewText);
    res.status(201).json({ success: true, message: "Review created successfully" });
  } catch (error) {
    console.error(error);
    // show the error message from my stored procedure
    if (error.code === "P0001") {
      return res.status(400).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

module.exports = { createReview };

const updateReview = async (req, res) => {
  const reviewId = req.params.id;
  const { rating, reviewText } = req.body;
  const memberId = req.user.id;

  try {
    await reviewsModel.updateReview(memberId, reviewId, rating, reviewText);
    res.status(200).json({ success: true, message: "Review updated successfully" });
  } catch (error) {
    console.error(error);
    // show the error message from my stored procedure
    if (error.code === "P0001") {
      return res.status(400).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

module.exports = { createReview, updateReview };

   