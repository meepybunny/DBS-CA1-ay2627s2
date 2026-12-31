const { query } = require("../config/database");

const getAllProducts = async () => {
  const result = await query("SELECT * FROM public.product ORDER BY id");
  return result.rows;
};

const getProductById = async (id) => {
  const result = await query("SELECT * FROM public.product WHERE id = $1", [id]);
  return result.rows[0];
};

const getProductWithReviews = async (id) => {
  const product = await query(
    `SELECT id, name, description, unit_price, country, product_type,
            manufactured_on::text AS manufactured_on
     FROM public.product WHERE id = $1`,
    [id]
  );
  if (product.rows.length === 0) {
    return { product: null, reviews: [] };
  }
  const reviews = await query(
    `SELECT review_id, username, review_rating, review_content,
            last_updated::text AS last_updated
     FROM get_product_reviews($1)`,
    [id]
  );
  return { product: product.rows[0], reviews: reviews.rows };
};

module.exports = { getAllProducts, getProductById, getProductWithReviews };