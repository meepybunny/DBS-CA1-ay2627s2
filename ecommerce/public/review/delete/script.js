// TODO: Implement the code to delete a review and its associated comments
document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/auth/login";
        return;
    }
    document.getElementById("navUsername").textContent = localStorage.getItem("username") || "User";

    // fill in the review that was clicked on the My Reviews page
    const review = JSON.parse(localStorage.getItem("selectedReview") || "null");
    if (review) {
        document.getElementById("reviewId").value = review.reviewId;
    }

    document.getElementById("deleteReviewForm").addEventListener("submit", deleteReview);
});

async function deleteReview(e) {
    e.preventDefault();
    const messageEl = document.getElementById("message");
    const reviewId = document.getElementById("reviewId").value || 0;

    try {
        const res = await fetch(`/api/review/${reviewId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        const data = await res.json();
        messageEl.textContent = data.message;
        messageEl.className = data.success ? "success" : "error";
        if (data.success) {
            localStorage.removeItem("selectedReview");
        }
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