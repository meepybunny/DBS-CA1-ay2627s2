-- Checks if a member has a completed order for a product.
-- A row means they can review it. No rows means they cannot.
-- Will be used inside create_review.

-- Test 1: johnsmith (2), product 11, COMPLETED: returns 1 row
SELECT 1
FROM sale_order so
JOIN sale_order_item soi ON soi.sale_order_id = so.id
WHERE so.member_id = 2
  AND soi.product_id = 11
  AND so.status = 'COMPLETED';

-- Test 2: mikewong (4), product 4, still PACKING: returns no rows
SELECT 1
FROM sale_order so
JOIN sale_order_item soi ON soi.sale_order_id = so.id
WHERE so.member_id = 4
  AND soi.product_id = 4
  AND so.status = 'COMPLETED';