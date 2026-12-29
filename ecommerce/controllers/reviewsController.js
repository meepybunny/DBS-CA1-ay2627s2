const reviewsModel = require("../models/reviewsModel");
module.exports.createReview = async (req, res, next) => {
  const { productId, rating, reviewText } = req.body;
  const memberId = res.locals.userId;

  try {
    await model.createReview(memberId, productId, rating, reviewText);
    res.status(201).json({ message: 'Review created successfully' });
  } catch (error) {
    console.error(error);
    // P0001 = our own RAISE EXCEPTION messages
    if (error.code === 'P0001') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Something went wrong' });
  }
};

module.exports.getAllReviewsByProductId = async (req, res, next) => {
  const { productId } = req.params;

  try {
    const reviews = await model.getAllReviewsByProductId(productId);
    res.status(200).json({ reviews });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Something went wrong' });
  }
};

   