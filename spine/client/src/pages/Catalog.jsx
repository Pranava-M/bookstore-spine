import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import CartDrawer from "../components/CartDrawer.jsx";
import BookCard from "../components/BookCard.jsx";
import GenreChips from "../components/GenreChips.jsx";
import RevealOnScroll from "../components/RevealOnScroll.jsx";
import { StaggerGrid, StaggerItem } from "../components/Stagger.jsx";
import PageTransition from "../components/PageTransition.jsx";
import { useWishlist } from "../hooks/useWishlist.js";
import { api } from "../lib/api.js";

const GENRES = [
  "Fiction", "Sci-Fi", "Fantasy", "Mystery", "Romance", "Horror",
  "Biography", "History", "Self-Help", "Poetry", "Young Adult", "Non-Fiction",
];

const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "title", label: "Title A–Z" },
];

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const search = params.get("search") || "";
  const genre = params.get("genre") || "";
  const sort = params.get("sort") || "newest";
  const page = parseInt(params.get("page") || "1", 10);

  const [result, setResult] = useState({ books: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const { wishlistIds, toggleWishlist } = useWishlist();

  useEffect(() => {
    setLoading(true);
    api
      .listBooks({ search, genre, sort, page })
      .then(setResult)
      .finally(() => setLoading(false));
  }, [search, genre, sort, page]);

  function updateParam(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <PageTransition className="min-h-screen bg-void">
      <Navbar />
      <CartDrawer />

      <div className="mx-auto max-w-6xl px-6 py-12">
        <RevealOnScroll>
          <p className="text-xs uppercase tracking-[0.25em] text-ember">The shelf</p>
          <h1 className="mt-2 font-display text-4xl uppercase text-bone">
            {genre || "Every book"}
          </h1>
          {search && <p className="mt-2 text-sm text-ash">Results for "{search}"</p>}
        </RevealOnScroll>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <GenreChips genres={GENRES} active={genre} onSelect={(g) => updateParam("genre", g)} />

          <select
            value={sort}
            onChange={(e) => updateParam("sort", e.target.value)}
            className="rounded-sm border border-hairline bg-panel px-3 py-2 text-xs uppercase tracking-wide text-bone outline-none focus:border-ember"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-10">
          {loading ? (
            <p className="text-sm text-ash">Loading…</p>
          ) : result.books.length === 0 ? (
            <div className="py-24 text-center">
              <p className="font-display text-xl uppercase text-bone">No books found</p>
              <p className="mt-2 text-sm text-ash">Try a different search or genre.</p>
            </div>
          ) : (
            <>
              <p className="mb-5 text-xs uppercase tracking-wide text-ash">
                {result.total} {result.total === 1 ? "book" : "books"}
              </p>
              <StaggerGrid
                key={`${genre}-${sort}-${page}-${search}`}
                className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4"
              >
                {result.books.map((book) => (
                  <StaggerItem key={book._id}>
                    <BookCard
                      book={book}
                      wishlisted={wishlistIds.has(book._id)}
                      onToggleWishlist={toggleWishlist}
                    />
                  </StaggerItem>
                ))}
              </StaggerGrid>

              {result.pages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-4">
                  <button
                    disabled={page <= 1}
                    onClick={() => updateParam("page", String(page - 1))}
                    className="flex items-center gap-1 rounded-full border border-hairline px-3 py-1.5 text-xs uppercase tracking-wide text-bone disabled:opacity-30"
                  >
                    <ChevronLeft size={14} /> Prev
                  </button>
                  <span className="text-xs text-ash">
                    Page {page} of {result.pages}
                  </span>
                  <button
                    disabled={page >= result.pages}
                    onClick={() => updateParam("page", String(page + 1))}
                    className="flex items-center gap-1 rounded-full border border-hairline px-3 py-1.5 text-xs uppercase tracking-wide text-bone disabled:opacity-30"
                  >
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
