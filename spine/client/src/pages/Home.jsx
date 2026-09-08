import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import CartDrawer from "../components/CartDrawer.jsx";
import BookCard from "../components/BookCard.jsx";
import RevealOnScroll from "../components/RevealOnScroll.jsx";
import { StaggerGrid, StaggerItem } from "../components/Stagger.jsx";
import PageTransition from "../components/PageTransition.jsx";
import { useWishlist } from "../hooks/useWishlist.js";
import { api } from "../lib/api.js";

const GENRE_PREVIEW = [
  "Fiction", "Sci-Fi", "Fantasy", "Mystery", "Romance", "Horror",
  "Biography", "History", "Self-Help", "Poetry", "Young Adult", "Non-Fiction",
];

const HEADLINE_TOP = "Find your".split(" ");
const HEADLINE_BOTTOM = "next obsession.".split(" ");

const wordVariants = {
  hidden: { opacity: 0, y: 40, rotateX: 40 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: { duration: 0.7, delay: 0.15 + i * 0.08, ease: [0.19, 1, 0.22, 1] },
  }),
};

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const { wishlistIds, toggleWishlist } = useWishlist();

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const glowY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const heroFade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  useEffect(() => {
    api
      .getFeatured()
      .then(({ books }) => setFeatured(books))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PageTransition className="min-h-screen bg-void">
      <Navbar />
      <CartDrawer />

      <section
        ref={heroRef}
        className="relative flex min-h-[78vh] items-center overflow-hidden border-b border-hairline"
      >
        {/* Ambient drifting glow, parallaxed against scroll */}
        <motion.div
          style={{ y: glowY }}
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_20%,rgba(255,106,27,0.1),transparent)]"
        />
        <motion.div
          animate={{ x: [0, 30, -10, 0], y: [0, -20, 15, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute left-[15%] top-[20%] h-64 w-64 rounded-full bg-cyan/10 blur-[90px]"
        />
        <motion.div
          animate={{ x: [0, -25, 15, 0], y: [0, 20, -15, 0] }}
          transition={{ duration: 19, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute right-[12%] top-[35%] h-72 w-72 rounded-full bg-ember/10 blur-[100px]"
        />

        <motion.div
          style={{ y: textY, opacity: heroFade }}
          className="relative mx-auto max-w-4xl px-6 py-24 text-center"
        >
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-5 text-xs uppercase tracking-[0.3em] text-ash"
          >
            96 books · 12 genres · one shelf
          </motion.p>

          <h1
            style={{ perspective: 600 }}
            className="font-display text-5xl uppercase leading-[0.95] text-bone sm:text-7xl"
          >
            <span className="block overflow-hidden">
              {HEADLINE_TOP.map((word, i) => (
                <motion.span
                  key={word}
                  custom={i}
                  variants={wordVariants}
                  initial="hidden"
                  animate="visible"
                  className="mr-4 inline-block"
                  style={{ transformOrigin: "50% 100%" }}
                >
                  {word}
                </motion.span>
              ))}
            </span>
            <span className="block overflow-hidden text-ember">
              {HEADLINE_BOTTOM.map((word, i) => (
                <motion.span
                  key={word}
                  custom={HEADLINE_TOP.length + i}
                  variants={wordVariants}
                  initial="hidden"
                  animate="visible"
                  className="mr-4 inline-block"
                  style={{ transformOrigin: "50% 100%" }}
                >
                  {word}
                </motion.span>
              ))}
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.55 }}
            className="mx-auto mt-6 max-w-md text-sm text-ash"
          >
            A shelf of real books worth getting lost in — fiction, sci-fi, mystery,
            and everything between. No algorithm, just a good catalog.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.7 }}
          >
            <Link
              to="/catalog"
              className="group mt-9 inline-flex items-center gap-2 rounded-full bg-ember px-7 py-3 text-sm font-semibold uppercase tracking-wide text-void transition-transform hover:scale-105 active:scale-95"
            >
              Browse the shelf
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </motion.div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <RevealOnScroll>
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-ember">Featured</p>
              <h2 className="mt-2 font-display text-3xl uppercase text-bone">Staff picks</h2>
            </div>
            <Link to="/catalog" className="text-xs uppercase tracking-wide text-ash hover:text-bone">
              View all →
            </Link>
          </div>
        </RevealOnScroll>

        {loading ? (
          <p className="text-sm text-ash">Loading…</p>
        ) : (
          <StaggerGrid className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {featured.map((book) => (
              <StaggerItem key={book._id}>
                <BookCard
                  book={book}
                  wishlisted={wishlistIds.has(book._id)}
                  onToggleWishlist={toggleWishlist}
                />
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </section>

      <section className="border-t border-hairline bg-ink/50 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <RevealOnScroll>
            <p className="text-xs uppercase tracking-[0.25em] text-cyan">Browse by</p>
            <h2 className="mt-2 font-display text-3xl uppercase text-bone">Genre</h2>
          </RevealOnScroll>
          <StaggerGrid className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {GENRE_PREVIEW.map((g) => (
              <StaggerItem key={g}>
                <Link
                  to={`/catalog?genre=${encodeURIComponent(g)}`}
                  className="group flex items-center justify-between rounded-sm border border-hairline bg-panel px-4 py-3.5 transition-colors hover:border-ember/50"
                >
                  <span className="font-display text-sm uppercase text-bone">{g}</span>
                  <ArrowRight size={14} className="text-ash transition-transform group-hover:translate-x-1 group-hover:text-ember" />
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>
    </PageTransition>
  );
}
