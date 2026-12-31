// TODO: Implement the necessary code to retrieve and
// display all reviews for a product, along with their comments.
document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/auth/login";
        return;
    }
    document.getElementById("navUsername").textContent = localStorage.getItem("username") || "User";
    loadReviews(token);
});

async function loadReviews(token) {
    const messageEl = document.getElementById("message");
    try {
        const res = await fetch("/api/review/retrieve/all", {
            headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();

        if (!data.success) {
            messageEl.textContent = data.message;
            return;
        }
        if (data.reviews.length === 0) {
            messageEl.textContent = "You have not written any reviews yet.";
            return;
        }
        data.reviews.forEach(showReview);
    } catch (err) {
        console.error(err);
        messageEl.textContent = "Failed to load reviews.";
    }
}

// builds one review card
// builds one review card
function showReview(review) {
    const card = document.createElement("div");
    card.className = "review-card";

    addText(card, "h3", `Review ID: ${review.reviewId}`);
    addText(card, "p", `Product Name: ${review.productName}`);
    addText(card, "p", `Rating: ${"⭐".repeat(review.reviewRating)}`);
    addText(card, "p", `Review Text: ${review.reviewContent}`);
   addText(card, "p", `Last Updated: ${new Date(review.lastUpdated).toLocaleString("en-US")}`);

    addText(card, "button", "Update").onclick = () => openPage("/review/update", review);
    addText(card, "button", "Delete").onclick = () => openPage("/review/delete", review);

    document.getElementById("reviewList").appendChild(card);
}

function addText(parent, tag, text) {
    const el = document.createElement(tag);
    el.textContent = text;
    parent.appendChild(el);
    return el;
}

// remembers which review was clicked, for the next page
function openPage(url, review) {
    localStorage.setItem("selectedReview", JSON.stringify(review));
    window.location.href = url;
}

function logout() {
    localStorage.clear();
    window.location.href = "/auth/login";
}
