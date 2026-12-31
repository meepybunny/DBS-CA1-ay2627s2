-- Gets all comments and nested replies for one review
CREATE OR REPLACE FUNCTION get_comments(p_review_id INT)
RETURNS TABLE (
  comment_id INT, parent_comment_id INT, member_id INT, username VARCHAR,
  comment_content TEXT, created_at TIMESTAMP, status VARCHAR, depth INT)
LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM review r WHERE r.review_id = p_review_id) THEN
    RAISE EXCEPTION 'Review not found';
  END IF;

  RETURN QUERY
  WITH RECURSIVE tree (id, lvl, path) AS (
    -- start with the top-level comments
    SELECT c.comment_id, 0, ARRAY[c.comment_id]
    FROM comment c
    WHERE c.review_id = p_review_id AND c.parent_comment_id IS NULL
    UNION ALL
    -- keep adding the replies to them
    SELECT c.comment_id, t.lvl + 1, t.path || c.comment_id
    FROM comment c
    JOIN tree t ON c.parent_comment_id = t.id
  )
  SELECT c.comment_id, c.parent_comment_id, c.member_id,
         CASE WHEN c.status = 'DELETED' THEN '[deleted]' ELSE m.username END,
         CASE WHEN c.status = 'DELETED' THEN '[deleted]' ELSE c.comment_content END,
         c.created_at, c.status, t.lvl
  FROM tree t
  JOIN comment c ON c.comment_id = t.id
  JOIN member m ON m.id = c.member_id
  ORDER BY t.path;
END; $$;