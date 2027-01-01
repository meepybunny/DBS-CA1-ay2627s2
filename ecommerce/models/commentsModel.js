const { query } = require("../config/database");
// Create a comment, or a reply if parentCommentId is given
const createComment = async (memberId, reviewId, content, parentCommentId) => {
  await query("CALL create_comment($1, $2, $3, $4)", [memberId, reviewId, content, parentCommentId]);
};

// Get all comments and replies for one review
const getCommentsByReviewId = async (reviewId) => {
  const result = await query(
    `SELECT comment_id, parent_comment_id, member_id, username,
            comment_content, created_at::text AS created_at, status, depth
     FROM get_comments($1)`,
    [reviewId]
  );
  return result.rows;
};

// Delete a member's own comment
const deleteComment = async (memberId, commentId) => {
  await query("CALL delete_comment($1, $2)", [memberId, commentId]);
};

module.exports = { createComment, getCommentsByReviewId, deleteComment };