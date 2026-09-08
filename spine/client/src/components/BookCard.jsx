import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Heart, ShoppingCart } from "lucide-react";
import BookCover from "./BookCover.jsx";
import StarRating from "./StarRating.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function BookCard({ book, wishlisted, onToggleWishlist }) {
  const { addToCart } = useCart();
  const cardRef = useRef(null);
  const [justAdded, setJustAdded] = useState(false);

  // Raw pointer position within the card, in -0.5..0.5 space
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const springConfig = { stiffness: 220, damping: 22, mass: 0.6 };
  const sx = useSpring(px, springConfig);
  const sy = useSpring(py, springConfig);

  const rotateX = useTransform(sy, [-0.5, 0.5], [9, -9]);
  const rotateY = useTransform(sx, [-0.5, 0.5], [-9, 9]);
  const shineX = useTransform(sx, [-0.5, 0.5], ["10%", "90%"]);
  const shineY = useTransform(sy, [-0.5, 0.5], ["10%", "90%"]);
  const liftShadow = useTransform(
    sy,
    [-0.5, 0.5],
    ["0 28px 40px -18px rgba(0,0,0,0.55)", "0 28px 40px -18px rgba(0,0,0,0.55)"]
  );

  function handleMouseMove(e) {
    const rect = cardRef.current.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  function handleMouseLeave() {
    px.set(0);
    py.set(0);
  }

  function handleAddToCart() {
    addToCart(book);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 650);
  }

  return (
    <div style={{ perspective: 900 }}>
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, boxShadow: liftShadow, transformStyle: "preserve-3d" }}
        whileHover={{ y: -6, scale: 1.015 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="group relative flex flex-col overflow-hidden rounded-sm border border-hairline bg-panel"
      >
        {/* Cursor-tracking glare, only visible on hover */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: useTransform(
              [shineX, shineY],
              ([x, y]) => `radial-gradient(circle at ${x} ${y}, rgba(255,255,255,0.16), transparent 55%)`
            ),
          }}
        />

        <button
          onClick={() => onToggleWishlist(book)}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-2.5 top-2.5 z-20 rounded-full bg-void/70 p-2 backdrop-blur transition-colors hover:bg-void"
          style={{ transform: "translateZ(30px)" }}
        >
          <motion.span
            key={wishlisted ? "on" : "off"}
            initial={{ scale: 0.6 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 12 }}
            className="block"
          >
            <Heart size={15} className={wishlisted ? "fill-ember text-ember" : "text-bone"} />
          </motion.span>
        </button>

        <Link to={`/books/${book._id}`} className="block overflow-hidden">
          <motion.div
            whileHover={{ scale: 1.08 }}
            transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
          >
            <BookCover book={book} className="aspect-[2/3] w-full" />
          </motion.div>
        </Link>

        <div style={{ transform: "translateZ(20px)" }} className="flex flex-1 flex-col gap-1.5 p-4">
          <p className="text-[0.6rem] uppercase tracking-[0.2em] text-ash">{book.genre}</p>
          <Link
            to={`/books/${book._id}`}
            className="line-clamp-2 font-display text-base uppercase leading-snug text-bone transition-colors hover:text-ember"
          >
            {book.title}
          </Link>
          <p className="text-sm text-ash">{book.author}</p>
          <StarRating value={book.rating} count={book.ratingCount} size={12} />

          <div className="mt-auto flex items-center justify-between pt-3">
            <span className="font-display text-lg text-ember">${book.price.toFixed(2)}</span>
            <motion.button
              onClick={handleAddToCart}
              whileTap={{ scale: 0.9 }}
              animate={justAdded ? { scale: [1, 1.15, 1] } : {}}
              transition={{ duration: 0.4 }}
              className={`flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs uppercase tracking-wide transition-colors ${
                justAdded
                  ? "border-ember bg-ember text-void"
                  : "border-hairline text-bone hover:border-ember hover:text-ember"
              }`}
            >
              <ShoppingCart size={13} />
              {justAdded ? "Added" : "Add"}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
