// TODO: Implement the code for the review update functionality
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
        document.getElementById("rating").value = review.reviewRating;
        document.getElementById("reviewText").value = review.reviewContent;
    }

    document.getElementById("updateReviewForm").addEventListener("submit", updateReview);
});

async function updateReview(e) {
    e.preventDefault();
    const messageEl = document.getElementById("message");
    const reviewId = document.getElementById("reviewId").value || 0;

    try {
        const res = await fetch(`/api/review/${reviewId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
            // an empty rating is sent as null so the SQL can reject it
            body: JSON.stringify({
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