const commentsModel = require("../models/commentsModel");

// P0001 = an error message from my own stored procedures
const handleError = (res, error) => {
  console.error(error);
  if (error.code === "P0001") {
    return res.status(400).json({ success: false, message: error.message });
  }
  res.status(500).json({ success: false, message: "Something went wrong" });
};

const createComment = async (req, res) => {
  const { reviewId, content, parentCommentId } = req.body;
  try {
    await commentsModel.createComment(req.user.id, reviewId, content, parentCommentId || null);
    res.status(201).json({ success: true, message: "Comment added successfully" });
  } catch (error) {
    handleError(res, error);
  }
};

const getComments = async (req, res) => {
  try {
    const comments = await commentsModel.getCommentsByReviewId(req.params.reviewId);
    res.status(200).json({ success: true, comments });
  } catch (error) {
    handleError(res, error);
  }
};

const deleteComment = async (req, res) => {
  try {
    await commentsModel.deleteComment(req.user.id, req.body.commentId);
    res.status(200).json({ success: true, message: "Comment deleted successfully" });
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = { createComment, getComments, deleteComment };
