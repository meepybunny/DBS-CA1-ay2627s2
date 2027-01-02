document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // Redirect non-admins away
  if (!token || parseInt(role) !== 1) {
    window.location.href = "/auth/login";
    return;
  }

  const username = localStorage.getItem("username") || "Admin";
  document.getElementById("navUsername").textContent = username;

  // dates start empty, so all orders are shown
  loadSummary();
});

// reads the filters, calls the API and shows the results
async function loadSummary() {
  const messageEl = document.getElementById("message");
  const value = (id) => document.getElementById(id).value;

  const params = new URLSearchParams({
    groupBy: value("groupBy"),
    startDate: value("startDate"),
    endDate: value("endDate"),
    productType: value("productCategory"),
    gender: value("genderFilter"),
    ageGroup: value("ageGroupFilter"),
    status: value("statusFilter"),
    sortBy: value("sortBy"),
    sortOrder: value("sortOrder"),
  });

  try {
    const res = await fetch(`/api/dashboard/salesOrderSummary?${params}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    const data = await res.json();

    if (!data.success) {
      clearTable();
      showMessage(messageEl, data.message, "error");
      return;
    }

    messageEl.className = "message hidden";
    const groupSelect = document.getElementById("groupBy");
    document.getElementById("groupHeader").textContent =
      groupSelect.options[groupSelect.selectedIndex].text;
    renderTable(data.summary);
    updateStatCards(data.totals);
  } catch (err) {
    console.error(err);
    clearTable();
    showMessage(messageEl, "Failed to load the summary. Please try again.", "error");
  }
}

function renderTable(rows) {
  if (rows.length === 0) {
    clearTable();
    document.getElementById("resultCount").textContent = "0 records found";
    return;
  }

  const tbody = document.getElementById("summaryTableBody");
  tbody.innerHTML = "";
  const genderNames = { M: "Male", F: "Female" };

  rows.forEach((row) => {
    const tr = document.createElement("tr");
    const cells = [
      genderNames[row.groupName] || row.groupName,
      row.totalOrders,
      row.totalCustomers,
      row.totalQuantity,
      formatMoney(row.totalRevenue),
      formatMoney(row.avgOrderValue),
      new Date(row.latestOrder).toLocaleDateString("en-GB"),
    ];
    cells.forEach((text) => {
      const td = document.createElement("td");
      td.textContent = text;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });

  document.getElementById("resultCount").textContent =
    `${rows.length} record${rows.length !== 1 ? "s" : ""} found`;
}

// the totals are calculated by the SQL function, not here
function updateStatCards(totals) {
  const t = totals || { totalOrders: 0, totalRevenue: 0, totalCustomers: 0, avgOrderValue: 0 };
  document.getElementById("statTotalOrders").textContent = t.totalOrders;
  document.getElementById("statTotalRevenue").textContent = formatMoney(t.totalRevenue);
  document.getElementById("statTotalCustomers").textContent = t.totalCustomers;
  document.getElementById("statAvgOrder").textContent = formatMoney(t.avgOrderValue);
}

function formatMoney(amount) {
  return `S$${Number(amount).toFixed(2)}`;
}

function clearTable() {
  const tbody = document.getElementById("summaryTableBody");
  const countEl = document.getElementById("resultCount");
  countEl.textContent = "No data loaded";
  tbody.innerHTML = `
    <tr>
      <td colspan="7" class="table-placeholder">
        <div class="placeholder-content">
          <div class="placeholder-icon">📊</div>
          <p>No results to show. Change the filters above and click <strong>Search</strong>.</p>
        </div>
      </td>
    </tr>`;

  // Reset stat cards
  ["statTotalOrders", "statTotalRevenue", "statTotalCustomers", "statAvgOrder"]
    .forEach((id) => {
      document.getElementById(id).textContent = "–";
    });
}

function resetFilters() {
  ["startDate", "endDate", "productCategory", "genderFilter", "ageGroupFilter", "statusFilter"]
    .forEach((id) => {
      document.getElementById(id).value = "";
    });
  document.getElementById("groupBy").value = "product";
  document.getElementById("sortBy").value = "total_revenue";
  document.getElementById("sortOrder").value = "DESC";
  loadSummary();
}

// turns the table on the page into a CSV file
function exportCSV() {
  const messageEl = document.getElementById("message");
  if (document.querySelector("#summaryTableBody .table-placeholder")) {
    showMessage(messageEl, "There is no data to export.", "error");
    return;
  }

  const rows = [...document.querySelectorAll("#summaryTable tr")];
  const csv = rows
    .map((row) =>
      [...row.children]
        .map((cell) => `"${cell.textContent.trim().replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\n");

  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  link.download = "sales_order_summary.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

function showMessage(el, msg, type) {
  el.textContent = msg;
  el.className = `message ${type}`;
}

function logout() {
  localStorage.clear();
  window.location.href = "/auth/login";
}