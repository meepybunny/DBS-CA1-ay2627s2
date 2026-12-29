CREATE OR REPLACE PROCEDURE create_review(
  p_member_id INT, p_product_id INT, p_rating INT, p_content TEXT)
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

  -- This member must have a completed order with this product
  IF NOT EXISTS (
    SELECT 1
    FROM sale_order so
    JOIN sale_order_item soi ON soi.sale_order_id = so.id
    WHERE so.member_id = p_member_id
      AND soi.product_id = p_product_id
      AND so.status = 'COMPLETED'
  ) THEN
    RAISE EXCEPTION 'You can only review products from your completed orders';
  END IF;

  -- One review per product
  IF EXISTS (SELECT 1 FROM review
             WHERE member_id = p_member_id AND product_id = p_product_id) THEN
    RAISE EXCEPTION 'You have already reviewed this product';
  END IF;

  INSERT INTO review (member_id, product_id, review_rating, review_content)
  VALUES (p_member_id, p_product_id, p_rating, TRIM(p_content));
END; $$;