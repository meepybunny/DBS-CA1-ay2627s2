-- Deletes a member's own review (its comments are deleted by ON DELETE CASCADE)
CREATE OR REPLACE PROCEDURE delete_review(
  p_member_id INT, p_review_id INT)
LANGUAGE plpgsql AS $$
BEGIN
  -- The review must exist and belong to this member
  IF NOT EXISTS (
    SELECT 1 FROM review
    WHERE review_id = p_review_id
      AND member_id = p_member_id
  ) THEN
    RAISE EXCEPTION 'Review not found or it is not yours';
  END IF;

  DELETE FROM review WHERE review_id = p_review_id;
END; $$;