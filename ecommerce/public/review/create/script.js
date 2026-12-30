// TODO: Implement the necessary code for create review functionality
document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/auth/login";
        return;
    }
    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;

    // the product page saves these when "Write a Review" is clicked
    const productIdInput = document.getElementById("productId");
    const heading = document.querySelector(".page-header h1");
    const productName = localStorage.getItem("selectedProductName");
    productIdInput.value = localStorage.getItem("selectedProductId") || "";
    if (productName) {
        heading.textContent = `Create Review for ${productName}`;
    }
    // if the id is changed by hand, the name may no longer match
    productIdInput.addEventListener("input", () => {
        heading.textContent = "Create Review";
    });

    document.getElementById("createReviewForm").addEventListener("submit", createReview);
});

async function createReview(e) {
    e.preventDefault();
    const messageEl = document.getElementById("message");

    try {
        const res = await fetch("/api/review", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
            // an empty box is sent as null so the SQL can reject it
            body: JSON.stringify({
                productId: document.getElementById("productId").value || null,
                rating: document.getElementById("rating").value || null,
                reviewText: document.getElementById("reviewText").value,
            }),
        });
        const data = await res.json();
        messageEl.textContent = data.message;
        messageEl.className = data.success ? "success" : "error";
    } catch (err) {
        console.error(err);
        messageEl.textContent = "Cannot connect to server.";
        messageEl.className = "error";
    }
}

function logout() {
    localStorage.clear();
    window.location.href = "/auth/login";
}