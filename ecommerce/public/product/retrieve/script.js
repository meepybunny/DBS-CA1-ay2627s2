let allProducts = [];

document.addEventListener("DOMContentLoaded", () => {
  const username = localStorage.getItem("username") || "User";
  document.getElementById("navUsername").textContent = username;

  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "/auth/login";
    return;
  }

  // ?id=11 in the URL shows one product, otherwise show all products
  const productId = new URLSearchParams(window.location.search).get("id");
  if (productId) {
    loadProduct(productId);
  } else {
    loadProducts();
  }
});

// ==================== ALL PRODUCTS ====================

async function loadProducts() {
  const token = localStorage.getItem("token");
  try {
    const res = await fetch("/api/product/retrieve/all", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (data.success) {
      allProducts = data.products;
      renderProducts(allProducts);
    } else {
      showError(data.message);
    }
  } catch (err) {
    showError("Failed to load products. Please try again.");
  }
}

function renderProducts(products) {
  const grid = document.getElementById("productGrid");
  const countEl = document.getElementById("productCount");

  countEl.textContent = `Showing ${products.length} product${products.length !== 1 ? "s" : ""}`;

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="no-results">
        <div class="no-results-icon">🔍</div>
        <h3>No products found</h3>
        <p>Try adjusting your search or filter.</p>
      </div>`;
    return;
  }

  grid.innerHTML = products.map((p) => {
    const stockClass = p.stockQuantity === 0 ? "out" : p.stockQuantity < 20 ? "low" : "";
    const stockLabel = p.stockQuantity === 0 ? "Out of Stock" : `${p.stockQuantity} in stock`;
    return `
      <div class="product-card">
        <div class="product-image-wrapper">
          <div class="product-image-placeholder">🍶</div>
          <span class="product-type-badge">${p.productType || "Bottle"}</span>
        </div>
        <div class="product-body">
          <div class="product-name">${p.name}</div>
          <div class="product-description">${p.description || "No description available."}</div>
          <div class="product-country">🌏 Made in ${p.country || "N/A"}</div>
          <div class="product-meta">
            <span class="product-price">S$${parseFloat(p.unitPrice).toFixed(2)}</span>
            <span class="product-stock ${stockClass}">${stockLabel}</span>
          </div>
          <button class="btn-review" onclick="goToReview(${p.id}, '${encodeURIComponent(p.name)}')">
            ✍️ Write a Review
          </button>
          <button class="btn-review" onclick="window.location.href='/product/retrieve/?id=${p.id}'">
            💬 View Reviews
          </button>
        </div>
      </div>`;
  }).join("");
}

function filterProducts() {
  const search = document.getElementById("searchInput").value.toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const sort = document.getElementById("sortFilter").value;

  let filtered = allProducts.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search) ||
      (p.description && p.description.toLowerCase().includes(search));
    const matchCategory = !category || p.productType === category;
    return matchSearch && matchCategory;
  });

  if (sort === "price-asc") filtered.sort((a, b) => a.unitPrice - b.unitPrice);
  else if (sort === "price-desc") filtered.sort((a, b) => b.unitPrice - a.unitPrice);
  else if (sort === "name-asc") filtered.sort((a, b) => a.name.localeCompare(b.name));

  renderProducts(filtered);
}

// ==================== ONE PRODUCT AND ITS REVIEWS ====================

async function loadProduct(id) {
  document.querySelector(".filter-bar").style.display = "none";
  document.querySelector(".stats-bar").style.display = "none";
  document.getElementById("productGrid").style.display = "none";

  try {
    const res = await fetch(`/api/product/retrieve/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    const data = await res.json();
    if (!data.success) {
      showError(data.message);
      return;
    }

    const product = data.product;
    document.querySelector(".page-header h1").textContent = product.name;
    document.querySelector(".page-header p").textContent = product.description || "";

    const detail = document.getElementById("productDetail");
    addText(detail, "p", `Price: S$${parseFloat(product.unitPrice).toFixed(2)}`);
    addText(detail, "p", `Type: ${product.productType}`);
    addText(detail, "p", `Country: ${product.country}`);
    addText(detail, "p", `Manufactured On: ${new Date(product.manufacturedOn).toLocaleDateString()}`);
    addText(detail, "h2", "Reviews For This Product");

    if (data.reviews.length === 0) {
      addText(detail, "p", "No reviews yet.");
    }
    data.reviews.forEach((review) => showReview(detail, review));
  } catch (err) {
    console.error(err);
    showError("Failed to load product. Please try again.");
  }
}

// builds one review card with its comments
function showReview(parent, review) {
  const card = document.createElement("div");
  card.style.cssText = "background:#fff; padding:20px 24px; margin:16px 0; border-radius:12px;";

  addText(card, "h3", `Member Username: ${review.username}`);
  addText(card, "p", `Rating: ${"⭐".repeat(review.reviewRating)}`);
  addText(card, "p", `Review Text: ${review.reviewContent}`);
  addText(card, "p", `Last Updated: ${new Date(review.lastUpdated).toLocaleString("en-US")}`);

  addText(card, "h4", "Comments").style.marginTop = "16px";
  addText(card, "div", "").id = `comments-${review.reviewId}`;
  addCommentForm(card, review.reviewId, null, "Comment");
  addText(card, "p", "").id = `message-${review.reviewId}`;

  parent.appendChild(card);
  loadComments(review.reviewId);
}

// ==================== COMMENTS ====================

// loads all comments for one review
async function loadComments(reviewId) {
  const box = document.getElementById(`comments-${reviewId}`);
  try {
    const res = await fetch(`/api/comment/retrieve/${reviewId}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    const data = await res.json();
    box.innerHTML = "";
    if (!data.success) {
      addText(box, "p", data.message);
      return;
    }
    if (data.comments.length === 0) {
      addText(box, "p", "No comments yet.");
    }
    data.comments.forEach((comment) => showComment(box, reviewId, comment));
  } catch (err) {
    console.error(err);
    box.textContent = "Failed to load comments.";
  }
}

// builds one comment, moved to the right by its depth
function showComment(box, reviewId, comment) {
  const row = document.createElement("div");
  row.style.cssText = "border-left:3px solid #cdd8e4; padding:6px 12px; margin-top:10px;";
  row.style.marginLeft = `${Math.min(comment.depth, 6) * 28}px`;

  if (comment.status === "DELETED") {
    addText(row, "p", "[deleted]").style.color = "#888";
  } else {
    addText(row, "strong", comment.username);
    addText(row, "p", comment.commentContent);
    addText(row, "small", new Date(comment.createdAt).toLocaleString("en-US"));

    const replyButton = addText(row, "button", "Reply");
    replyButton.style.marginLeft = "10px";
    replyButton.onclick = () => {
      replyButton.disabled = true;
      addCommentForm(row, reviewId, comment.commentId, "Send reply");
    };

    // only show Delete on the member's own comments
    if (comment.memberId === Number(localStorage.getItem("memberId"))) {
      const deleteButton = addText(row, "button", "Delete");
      deleteButton.style.marginLeft = "6px";
      deleteButton.onclick = () => deleteComment(reviewId, comment.commentId);
    }
  }
  box.appendChild(row);
}

// the same form is used for comments and replies
function addCommentForm(parent, reviewId, parentCommentId, buttonText) {
  const form = document.createElement("form");
  form.style.cssText = "display:flex; gap:8px; margin-top:12px;";

  const input = document.createElement("input");
  input.placeholder = parentCommentId ? "Write a reply..." : "Write a comment...";
  input.style.cssText = "flex:1; padding:8px; font:inherit;";
  form.appendChild(input);
  addText(form, "button", buttonText);

  form.onsubmit = async (e) => {
    e.preventDefault();
    const success = await createComment(reviewId, input.value, parentCommentId);
    if (success) {
      form.reset();
    }
  };
  parent.appendChild(form);
}

// parentCommentId is null for a top-level comment
function createComment(reviewId, content, parentCommentId) {
  return sendCommentRequest(reviewId, "/api/comment/create", "POST", { reviewId, content, parentCommentId });
}

function deleteComment(reviewId, commentId) {
  return sendCommentRequest(reviewId, "/api/comment/delete", "DELETE", { commentId });
}

// sends the request, shows the message, then reloads the comments
async function sendCommentRequest(reviewId, url, method, body) {
  try {
    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    showCommentMessage(reviewId, data);
    if (data.success) {
      loadComments(reviewId);
    }
    return data.success;
  } catch (err) {
    console.error(err);
    showCommentMessage(reviewId, { success: false, message: "Cannot connect to server." });
    return false;
  }
}

function showCommentMessage(reviewId, data) {
  const el = document.getElementById(`message-${reviewId}`);
  el.textContent = data.message;
  el.style.color = data.success ? "#1c5c2b" : "#b3261e";
}

// ==================== HELPERS ====================

function addText(parent, tag, text) {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.appendChild(el);
  return el;
}

function goToReview(productId, productName) {
  localStorage.setItem("selectedProductId", productId);
  localStorage.setItem("selectedProductName", decodeURIComponent(productName));
  window.location.href = "/review/create";
}

function logout() {
  localStorage.clear();
  window.location.href = "/auth/login";
}

function showError(msg) {
  const el = document.getElementById("message");
  el.textContent = msg;
  el.className = "message error";
}