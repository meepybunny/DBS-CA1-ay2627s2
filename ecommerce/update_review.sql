-- Updates a member's own review
CREATE OR REPLACE PROCEDURE update_review(
  p_member_id INT, p_review_id INT, p_rating INT, p_content TEXT)
LANGUAGE plpgsql AS $$
BEGIN
  -- Rating must be 1 to 5
  IF p_rating IS NULL OR p_rating NOT BETWEEN 1 AND 5 THEN
    RAISE EXCEPTION 'Rating must be between 1 and 5';
  END IF;

  -- Text cannot be empty
  IF p_content IS NULL OR TRIM(p_content) = '' THEN
    RAISE EXCEPTION 'Review text cannot be empty';
  END IF;

  -- The review must exist and belong to this member
  IF NOT EXISTS (
    SELECT 1 FROM review
    WHERE review_id = p_review_id
      AND member_id = p_member_id
  ) THEN
    RAISE EXCEPTION 'Review not found or it is not yours';
  END IF;

  UPDATE review
  SET review_rating = p_rating,
      review_content = TRIM(p_content),
      last_updated = now()
  WHERE review_id = p_review_id;
END; $$;