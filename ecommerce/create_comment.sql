-- Creates a comment on a review, or a reply if a parent comment is given
CREATE OR REPLACE PROCEDURE create_comment(
  p_member_id INT, p_review_id INT, p_content TEXT,
  p_parent_comment_id INT DEFAULT NULL)
LANGUAGE plpgsql AS $$
DECLARE
  v_review_author INT;
  v_parent comment%ROWTYPE;
BEGIN
  -- Text cannot be empty
  IF p_content IS NULL OR TRIM(p_content) = '' THEN
    RAISE EXCEPTION 'Comment cannot be empty';
  END IF;

  -- The review must exist
  SELECT member_id INTO v_review_author
  FROM review WHERE review_id = p_review_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Review not found';
  END IF;

  IF p_parent_comment_id IS NULL THEN
    -- Top-level comment: the review author is not allowed
    IF p_member_id = v_review_author THEN
      RAISE EXCEPTION 'You cannot comment on your own review, but you can reply to comments';
    END IF;
  ELSE
    -- Reply: the parent must exist, be on the same review and not be deleted
    SELECT * INTO v_parent
    FROM comment WHERE comment_id = p_parent_comment_id;
    IF NOT FOUND OR v_parent.review_id <> p_review_id THEN
      RAISE EXCEPTION 'The comment you are replying to was not found on this review';
    END IF;
    IF v_parent.status = 'DELETED' THEN
      RAISE EXCEPTION 'You cannot reply to a deleted comment';
    END IF;
    -- The review author can only reply to other members
    IF p_member_id = v_review_author AND v_parent.member_id = p_member_id THEN
      RAISE EXCEPTION 'You cannot reply to your own comment on your own review';
    END IF;
  END IF;

  INSERT INTO comment (member_id, review_id, parent_comment_id, comment_content)
  VALUES (p_member_id, p_review_id, p_parent_comment_id, TRIM(p_content));
END; $$;