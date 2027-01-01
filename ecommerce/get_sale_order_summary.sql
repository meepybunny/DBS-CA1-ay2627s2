-- Summarises sales for the admin dashboard, with filters, grouping and sorting
CREATE OR REPLACE FUNCTION get_sale_order_summary(
  p_group_by     TEXT DEFAULT 'product',
  p_start_date   DATE DEFAULT NULL,
  p_end_date     DATE DEFAULT NULL,
  p_gender       TEXT DEFAULT NULL,
  p_age_group    TEXT DEFAULT NULL,
  p_product_type TEXT DEFAULT NULL,
  p_status       TEXT DEFAULT NULL,
  p_sort_by      TEXT DEFAULT 'total_revenue',
  p_sort_order   TEXT DEFAULT 'DESC')
RETURNS TABLE (
  group_name TEXT, total_orders BIGINT, total_customers BIGINT,
  total_quantity NUMERIC, total_revenue NUMERIC,
  avg_order_value NUMERIC, latest_order TIMESTAMP)
LANGUAGE plpgsql AS $$
BEGIN
  -- Validation
  IF p_group_by IS NULL OR p_group_by NOT IN
     ('overall', 'product', 'product_type', 'member', 'gender', 'age_group', 'month') THEN
    RAISE EXCEPTION 'Invalid group by option';
  END IF;
  IF p_sort_by IS NULL OR p_sort_by NOT IN
     ('name', 'total_orders', 'total_quantity', 'total_revenue', 'avg_order_value', 'latest_order') THEN
    RAISE EXCEPTION 'Invalid sort by option';
  END IF;
  IF p_sort_order IS NULL OR p_sort_order NOT IN ('ASC', 'DESC') THEN
    RAISE EXCEPTION 'Sort order must be ASC or DESC';
  END IF;
  IF p_start_date > p_end_date THEN
    RAISE EXCEPTION 'Start date cannot be after end date';
  END IF;

  RETURN QUERY
  WITH sales AS (
    -- 1. Join the four tables and work out each member's age group
    SELECT so.id AS order_id, so.order_datetime, so.status,
           m.id AS member_id, m.username, m.gender,
           p.name AS product_name, p.product_type,
           soi.quantity, soi.quantity * p.unit_price AS amount,
           CASE
             WHEN m.dob IS NULL THEN 'Unknown'
             WHEN EXTRACT(YEAR FROM AGE(m.dob)) < 20 THEN 'Under 20'
             WHEN EXTRACT(YEAR FROM AGE(m.dob)) < 30 THEN '20-29'
             WHEN EXTRACT(YEAR FROM AGE(m.dob)) < 40 THEN '30-39'
             WHEN EXTRACT(YEAR FROM AGE(m.dob)) < 50 THEN '40-49'
             ELSE '50 and above'
           END AS age_group
    FROM sale_order so
    JOIN member m ON m.id = so.member_id
    JOIN sale_order_item soi ON soi.sale_order_id = so.id
    JOIN product p ON p.id = soi.product_id
  ),
  filtered AS (
    -- 2. Filter: a filter that is NULL is ignored
    SELECT s.*,
           CASE p_group_by
             WHEN 'product'      THEN s.product_name::TEXT
             WHEN 'product_type' THEN s.product_type::TEXT
             WHEN 'member'       THEN s.username::TEXT
             WHEN 'gender'       THEN s.gender::TEXT
             WHEN 'age_group'    THEN s.age_group
             WHEN 'month'        THEN TO_CHAR(s.order_datetime, 'YYYY-MM')
             ELSE 'Overall'
           END AS grp
    FROM sales s
    WHERE (p_start_date   IS NULL OR s.order_datetime >= p_start_date)
      AND (p_end_date     IS NULL OR s.order_datetime < p_end_date + 1)
      AND (p_gender       IS NULL OR s.gender = p_gender)
      AND (p_age_group    IS NULL OR s.age_group = p_age_group)
      AND (p_product_type IS NULL OR s.product_type = p_product_type)
      AND (p_status       IS NULL OR s.status = p_status)
  ),
  summary AS (
    -- 3. Group and aggregate: only COMPLETED orders count as revenue
    SELECT f.grp,
           COUNT(DISTINCT f.order_id) AS orders,
           COUNT(DISTINCT f.member_id) AS customers,
           SUM(f.quantity) AS qty,
           COALESCE(SUM(f.amount) FILTER (WHERE f.status = 'COMPLETED'), 0) AS revenue,
           COUNT(DISTINCT f.order_id) FILTER (WHERE f.status = 'COMPLETED') AS completed_orders,
           MAX(f.order_datetime) AS latest
    FROM filtered f
    GROUP BY f.grp
  ),
  result AS (
    SELECT s.*, COALESCE(ROUND(s.revenue / NULLIF(s.completed_orders, 0), 2), 0) AS avg_value
    FROM summary s
  ),
  sortable AS (
    -- 4. Pick the value to sort by
    SELECT r.*,
           CASE p_sort_by
             WHEN 'total_orders'    THEN r.orders
             WHEN 'total_quantity'  THEN r.qty
             WHEN 'total_revenue'   THEN r.revenue
             WHEN 'avg_order_value' THEN r.avg_value
             WHEN 'latest_order'    THEN EXTRACT(EPOCH FROM r.latest)
           END AS sort_value
    FROM result r
  )
  SELECT t.grp, t.orders, t.customers, t.qty, ROUND(t.revenue, 2), t.avg_value, t.latest
  FROM sortable t
  ORDER BY
    CASE WHEN p_sort_order = 'ASC'  THEN t.sort_value END ASC,
    CASE WHEN p_sort_order = 'DESC' THEN t.sort_value END DESC,
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'DESC' THEN t.grp END DESC,
    t.grp ASC;
END; $$;