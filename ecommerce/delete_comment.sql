-- Deletes a member's own comment by changing its status, so replies stay
CREATE OR REPLACE PROCEDURE delete_comment(
  p_member_id INT, p_comment_id INT)
LANGUAGE plpgsql AS $$
BEGIN
  -- The comment must exist, belong to this member and not be deleted already
  IF NOT EXISTS (
    SELECT 1 FROM comment
    WHERE comment_id = p_comment_id
      AND member_id = p_member_id
      AND status = 'ACTIVE'
  ) THEN
    RAISE EXCEPTION 'Comment not found or it is not yours';
  END IF;

  UPDATE comment SET status = 'DELETED' WHERE comment_id = p_comment_id;
END; $$;