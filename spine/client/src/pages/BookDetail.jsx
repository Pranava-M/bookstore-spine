import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, Minus, Plus, ShoppingCart } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import CartDrawer from "../components/CartDrawer.jsx";
import BookCover from "../components/BookCover.jsx";
import StarRating from "../components/StarRating.jsx";
import RevealOnScroll from "../components/RevealOnScroll.jsx";
import PageTransition from "../components/PageTransition.jsx";
import AnimatedNumber from "../components/AnimatedNumber.jsx";
import { useWishlist } from "../hooks/useWishlist.js";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { api } from "../lib/api.js";

export default function BookDetail() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const { wishlistIds, toggleWishlist } = useWishlist();

  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  const [ratingInput, setRatingInput] = useState(0);
  const [commentInput, setCommentInput] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .getBook(id)
      .then(({ book, reviews }) => {
        setBook(book);
        setReviews(reviews);
      })
      .finally(() => setLoading(false));
    window.scrollTo({ top: 0 });
  }, [id]);

  async function handleReviewSubmit(e) {
    e.preventDefault();
    if (!ratingInput) {
      showToast("Pick a star rating first.", "error");
      return;
    }
    setSubmittingReview(true);
    try {
      const { review, book: updatedBook } = await api.addReview(token, id, {
        rating: ratingInput,
        comment: commentInput,
      });
      setReviews((prev) => [review, ...prev]);
      setBook(updatedBook);
      setRatingInput(0);
      setCommentInput("");
      showToast("Review posted.");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSubmittingReview(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-void">
        <Navbar />
        <p className="px-6 py-24 text-center text-sm text-ash">Loading…</p>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-void">
        <Navbar />
        <div className="px-6 py-24 text-center">
          <p className="font-display text-2xl uppercase text-bone">Book not found</p>
          <Link to="/catalog" className="mt-4 inline-block text-sm text-ember hover:underline">
            Back to the shelf
          </Link>
        </div>
      </div>
    );
  }

  const wishlisted = wishlistIds.has(book._id);

  return (
    <PageTransition className="min-h-screen bg-void">
      <Navbar />
      <CartDrawer />

      <div className="mx-auto max-w-5xl px-6 py-14">
        <div className="grid gap-10 sm:grid-cols-[280px_1fr]">
          <motion.div
            initial={{ clipPath: "inset(0 100% 0 0)" }}
            animate={{ clipPath: "inset(0 0% 0 0)" }}
            transition={{ duration: 0.85, ease: [0.19, 1, 0.22, 1] }}
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <BookCover book={book} className="aspect-[2/3] w-full rounded-sm shadow-2xl shadow-black/50" />
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.19, 1, 0.22, 1] }}
          >
            <Link
              to={`/catalog?genre=${encodeURIComponent(book.genre)}`}
              className="text-xs uppercase tracking-[0.25em] text-cyan hover:underline"
            >
              {book.genre}
            </Link>
            <h1 className="mt-3 font-display text-4xl uppercase leading-tight text-bone">
              {book.title}
            </h1>
            <p className="mt-1.5 text-base text-ash">by {book.author}</p>

            <div className="mt-3">
              <StarRating value={book.rating} count={book.ratingCount} size={16} />
            </div>

            <p className="mt-6 max-w-xl text-sm leading-relaxed text-bone/85">{book.description}</p>

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-xs text-ash">
              {book.publishedYear && <span>Published {book.publishedYear}</span>}
              {book.pages && <span>{book.pages} pages</span>}
              {book.isbn && <span>ISBN {book.isbn}</span>}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <span className="font-display text-3xl text-ember">
                <AnimatedNumber value={book.price} prefix="$" />
              </span>

              <div className="flex items-center gap-2 rounded-full border border-hairline px-3 py-2">
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="text-ash hover:text-bone">
                  <Minus size={14} />
                </button>
                <span className="w-5 text-center text-sm text-bone">{quantity}</span>
                <button onClick={() => setQuantity((q) => q + 1)} className="text-ash hover:text-bone">
                  <Plus size={14} />
                </button>
              </div>

              <button
                onClick={() => addToCart(book, quantity)}
                className="flex items-center gap-2 rounded-full bg-ember px-6 py-3 text-sm font-semibold uppercase tracking-wide text-void transition-transform hover:scale-105"
              >
                <ShoppingCart size={16} />
                Add to cart
              </button>

              <button
                onClick={() => toggleWishlist(book)}
                className="flex items-center gap-2 rounded-full border border-hairline px-4 py-3 text-sm text-bone transition-colors hover:border-ember"
              >
                <Heart size={16} className={wishlisted ? "fill-ember text-ember" : ""} />
                {wishlisted ? "Saved" : "Save"}
              </button>
            </div>
          </motion.div>
        </div>

        <RevealOnScroll className="mt-16 border-t border-hairline pt-10">
          <h2 className="font-display text-2xl uppercase text-bone">
            Reviews {reviews.length > 0 && `(${reviews.length})`}
          </h2>

          {user ? (
            <form onSubmit={handleReviewSubmit} className="mt-6 rounded-sm border border-hairline bg-panel p-5">
              <p className="mb-2 text-xs uppercase tracking-wide text-ash">Your rating</p>
              <StarRating value={ratingInput} interactive size={20} onChange={setRatingInput} />
              <textarea
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                rows={3}
                placeholder="What did you think?"
                className="mt-4 w-full resize-none rounded-sm border border-hairline bg-ink px-3 py-2.5 text-sm text-bone outline-none focus:border-ember"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="mt-3 rounded-sm bg-ember px-5 py-2 text-xs font-semibold uppercase tracking-wide text-void hover:bg-ember/90 disabled:opacity-60"
              >
                {submittingReview ? "Posting…" : "Post review"}
              </button>
            </form>
          ) : (
            <p className="mt-4 text-sm text-ash">
              <Link to="/login" className="text-ember hover:underline">
                Log in
              </Link>{" "}
              to leave a review.
            </p>
          )}

          <ul className="mt-8 space-y-6">
            {reviews.map((r) => (
              <li key={r._id} className="border-b border-hairline pb-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-bone">{r.name}</p>
                  <StarRating value={r.rating} size={12} />
                </div>
                {r.comment && <p className="mt-2 text-sm text-ash">{r.comment}</p>}
              </li>
            ))}
            {reviews.length === 0 && (
              <p className="text-sm text-ash">No reviews yet — be the first.</p>
            )}
          </ul>
        </RevealOnScroll>
      </div>
    </PageTransition>
  );
}
