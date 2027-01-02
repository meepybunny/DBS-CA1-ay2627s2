const dashboardModel = require("../models/dashboardModel");

const getSaleOrderSummary = async (req, res) => {
  const q = req.query;
  // an empty filter is sent as null, which means "show all"
  const filters = {
    groupBy: q.groupBy || "product",
    startDate: q.startDate || null,
    endDate: q.endDate || null,
    gender: q.gender || null,
    ageGroup: q.ageGroup || null,
    productType: q.productType || null,
    status: q.status || null,
    sortBy: q.sortBy || "total_revenue",
    sortOrder: q.sortOrder || "DESC",
  };

  try {
    const summary = await dashboardModel.getSaleOrderSummary(filters);
    // the same filters in one group, for the totals at the top of the page
    const overall = await dashboardModel.getSaleOrderSummary({ ...filters, groupBy: "overall" });
    res.status(200).json({ success: true, summary, totals: overall[0] || null });
  } catch (error) {
    console.error(error);
    // P0001 = an error message from my own function
    if (error.code === "P0001") {
      return res.status(400).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

module.exports = { getSaleOrderSummary };