const { query } = require("../config/database");

// Create a review
const createReview = async (memberId, productId, rating, reviewText) => {
  await query("CALL create_review($1, $2, $3, $4)", [memberId, productId, rating, reviewText]);
};

// Get all reviews written by one member
const getReviewsByMemberId = async (memberId) => {
  const result = await query(
    `SELECT review_id, product_name, review_rating, review_content,
            last_updated::text AS last_updated
     FROM get_reviews($1)`,
    [memberId]
  );
  return result.rows;
};

// Update a member's own review
const updateReview = async (memberId, reviewId, rating, reviewText) => {
  await query("CALL update_review($1, $2, $3, $4)", [memberId, reviewId, rating, reviewText]);
};

// Delete a member's own review
const deleteReview = async (memberId, reviewId) => {
  await query("CALL delete_review($1, $2)", [memberId, reviewId]);
};

module.exports = { createReview, getReviewsByMemberId, updateReview, deleteReview };