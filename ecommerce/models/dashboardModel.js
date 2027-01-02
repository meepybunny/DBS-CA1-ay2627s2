const { query } = require("../config/database");

// Calls the summary function. A filter that is null is ignored by the SQL.
const getSaleOrderSummary = async (f) => {
  const result = await query(
    `SELECT group_name, total_orders, total_customers, total_quantity,
            total_revenue, avg_order_value, latest_order::text AS latest_order
     FROM get_sale_order_summary($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [f.groupBy, f.startDate, f.endDate, f.gender, f.ageGroup,
     f.productType, f.status, f.sortBy, f.sortOrder]
  );
  return result.rows;
};

module.exports = { getSaleOrderSummary };