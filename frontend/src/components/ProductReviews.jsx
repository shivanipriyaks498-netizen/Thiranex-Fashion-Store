
import { useEffect, useState } from "react";
import { Star, Trash2, Send, Pencil, X, Check } from "lucide-react";
import api from "../services/api";
import "./ProductReviews.css";

function ProductReviews({ productId }) {
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");

  const token = localStorage.getItem("token");

  let currentUser = {};
  try {
    currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    currentUser = {};
  }

  const currentUserId = currentUser._id || currentUser.id;

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/reviews/${productId}`);

      setReviews(response.data.reviews || []);
      setAverageRating(response.data.averageRating || 0);
      setTotalReviews(response.data.totalReviews || 0);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load reviews.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId) {
      fetchReviews();
    }
  }, [productId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!token) {
      setError("Please log in to submit a review.");
      return;
    }

    if (comment.trim().length < 3) {
      setError("Please write at least 3 characters.");
      return;
    }

    try {
      setSubmitting(true);

      await api.post(
        `/reviews/${productId}`,
        { rating, comment: comment.trim() },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setComment("");
      setRating(5);
      setMessage("Your review was submitted successfully.");
      await fetchReviews();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to submit your review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const startEditing = (review) => {
    setEditingReviewId(review._id);
    setEditRating(review.rating);
    setEditComment(review.comment);
    setMessage("");
    setError("");
  };

  const cancelEditing = () => {
    setEditingReviewId(null);
    setEditRating(5);
    setEditComment("");
  };

  const handleUpdate = async (e, reviewId) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!token) {
      setError("Please log in to edit your review.");
      return;
    }

    if (editComment.trim().length < 3) {
      setError("Please write at least 3 characters.");
      return;
    }

    try {
      setSubmitting(true);

      await api.put(
        `/reviews/${reviewId}`,
        {
          rating: editRating,
          comment: editComment.trim(),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setEditingReviewId(null);
      setEditRating(5);
      setEditComment("");
      setMessage("Your review was updated successfully.");
      await fetchReviews();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update your review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your review?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await api.delete(`/reviews/${reviewId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setMessage("Your review was deleted successfully.");
      await fetchReviews();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete your review."
      );
    }
  };

  const renderStars = (value) => (
    <span className="review-stars">
      {[1, 2, 3, 4, 5].map((number) => (
        <Star
          key={number}
          size={17}
          fill={number <= value ? "currentColor" : "none"}
        />
      ))}
    </span>
  );

  const renderRatingSelector = (value, onChange) => (
    <div className="rating-selector">
      {[1, 2, 3, 4, 5].map((number) => (
        <button
          key={number}
          type="button"
          className={number <= value ? "selected" : ""}
          onClick={() => onChange(number)}
          aria-label={`Rate ${number} out of 5`}
        >
          <Star
            size={25}
            fill={number <= value ? "currentColor" : "none"}
          />
        </button>
      ))}
    </div>
  );

  return (
    <section className="product-reviews">
      <div className="reviews-heading">
        <span className="section-eyebrow">CUSTOMER FEEDBACK</span>
        <h2>Reviews & Ratings</h2>
      </div>

      <div className="reviews-summary">
        <div className="average-rating">
          <strong>{averageRating.toFixed(1)}</strong>
          {renderStars(Math.round(averageRating))}
          <span>{totalReviews} customer reviews</span>
        </div>
      </div>

      {message && <p className="review-success">{message}</p>}
      {error && <p className="review-error">{error}</p>}

      <div className="review-form-container">
        <h3>Write a Review</h3>

        <form onSubmit={handleSubmit}>
          <label>Your Rating</label>
          {renderRatingSelector(rating, setRating)}

          <label htmlFor="review-comment">Your Review</label>

          <textarea
            id="review-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience with this product..."
            rows="4"
            maxLength="1000"
            required
          />

          <button
            type="submit"
            className="submit-review-button"
            disabled={submitting}
          >
            <Send size={17} />
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      </div>

      <div className="reviews-list">
        <h3>Customer Reviews ({totalReviews})</h3>

        {loading ? (
          <p>Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="no-reviews">
            No reviews yet. Be the first to review this product!
          </p>
        ) : (
          reviews.map((review) => {
            const reviewUserId =
              typeof review.user === "object"
                ? review.user?._id
                : review.user;

            const isOwner =
              currentUserId &&
              String(currentUserId) === String(reviewUserId);

            const isEditing = editingReviewId === review._id;

            return (
              <article className="review-card" key={review._id}>
                <div className="review-card-top">
                  <div>
                    <h4>
                      {typeof review.user === "object"
                        ? review.user?.name
                        : "Customer"}
                    </h4>
                    {renderStars(review.rating)}
                  </div>

                  {isOwner && !isEditing && (
                    <div className="review-actions">
                      <button
                        type="button"
                        className="edit-review-button"
                        onClick={() => startEditing(review)}
                        title="Edit your review"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        className="delete-review-button"
                        onClick={() => handleDelete(review._id)}
                        title="Delete your review"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <form
                    className="edit-review-form"
                    onSubmit={(e) => handleUpdate(e, review._id)}
                  >
                    <label>Edit your rating</label>
                    {renderRatingSelector(editRating, setEditRating)}

                    <label htmlFor={`edit-review-${review._id}`}>
                      Edit your comment
                    </label>

                    <textarea
                      id={`edit-review-${review._id}`}
                      value={editComment}
                      onChange={(e) => setEditComment(e.target.value)}
                      rows="4"
                      maxLength="1000"
                      required
                    />

                    <div className="edit-review-actions">
                      <button
                        type="submit"
                        className="save-review-button"
                        disabled={submitting}
                      >
                        <Check size={16} />
                        {submitting ? "Saving..." : "Save Changes"}
                      </button>

                      <button
                        type="button"
                        className="cancel-review-button"
                        onClick={cancelEditing}
                      >
                        <X size={16} />
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <p>{review.comment}</p>
                )}

                <span className="review-date">
                  {new Date(review.createdAt).toLocaleDateString()}
                </span>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}

export default ProductReviews;
