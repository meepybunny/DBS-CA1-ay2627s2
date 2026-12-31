-- Gets all reviews for one product
CREATE OR REPLACE FUNCTION get_product_reviews(p_product_id INT)
RETURNS TABLE (
  review_id INT, username VARCHAR, review_rating INT,
  review_content TEXT, last_updated TIMESTAMP)
LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM product p WHERE p.id = p_product_id) THEN
    RAISE EXCEPTION 'Product not found';
  END IF;

  RETURN QUERY
  SELECT r.review_id, m.username, r.review_rating,
         r.review_content, r.last_updated
  FROM review r
  JOIN member m ON m.id = r.member_id
  WHERE r.product_id = p_product_id
  ORDER BY r.last_updated DESC;
END; $$;