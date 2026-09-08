import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import CartDrawer from "../components/CartDrawer.jsx";
import BookCover from "../components/BookCover.jsx";
import RevealOnScroll from "../components/RevealOnScroll.jsx";
import PageTransition from "../components/PageTransition.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { api } from "../lib/api.js";

export default function Profile() {
  const { user, token } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.listOrders(token), api.getWishlist(token)])
      .then(([ordersRes, wishlistRes]) => {
        setOrders(ordersRes.orders);
        setWishlist(wishlistRes.wishlist);
      })
      .finally(() => setLoading(false));
  }, [token]);

  async function removeFromWishlist(book) {
    setWishlist((prev) => prev.filter((b) => b._id !== book._id));
    try {
      await api.toggleWishlist(token, book._id);
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  return (
    <PageTransition className="min-h-screen bg-void">
      <Navbar />
      <CartDrawer />

      <div className="mx-auto max-w-4xl px-6 py-14">
        <RevealOnScroll>
          <p className="text-xs uppercase tracking-[0.25em] text-ember">Your account</p>
          <h1 className="mt-2 font-display text-4xl uppercase text-bone">{user?.name}</h1>
          <p className="mt-1 text-sm text-ash">{user?.email}</p>
        </RevealOnScroll>

        <div className="mt-8 flex gap-6 border-b border-hairline">
          {["orders", "wishlist"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`relative pb-3 text-xs uppercase tracking-wide transition-colors ${
                tab === t ? "text-bone" : "text-ash hover:text-bone"
              }`}
            >
              {t === "orders" ? `Orders (${orders.length})` : `Wishlist (${wishlist.length})`}
              {tab === t && (
                <span className="absolute inset-x-0 -bottom-px h-px bg-ember" />
              )}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {loading ? (
            <p className="text-sm text-ash">Loading…</p>
          ) : tab === "orders" ? (
            orders.length === 0 ? (
              <p className="text-sm text-ash">
                No orders yet.{" "}
                <Link to="/catalog" className="text-ember hover:underline">
                  Start browsing
                </Link>
                .
              </p>
            ) : (
              <ul className="space-y-4">
                {orders.map((order) => (
                  <li key={order._id} className="rounded-sm border border-hairline bg-panel p-5">
                    <div className="flex items-center justify-between text-xs text-ash">
                      <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                      <span className="font-display text-base text-ember">
                        ${order.total.toFixed(2)}
                      </span>
                    </div>
                    <ul className="mt-3 space-y-1.5">
                      {order.items.map((item, i) => (
                        <li key={i} className="text-sm text-bone">
                          {item.title} <span className="text-ash">× {item.quantity}</span>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            )
          ) : wishlist.length === 0 ? (
            <p className="text-sm text-ash">
              Nothing saved yet.{" "}
              <Link to="/catalog" className="text-ember hover:underline">
                Browse the shelf
              </Link>
              .
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {wishlist.map((book) => (
                <div key={book._id} className="group relative">
                  <button
                    onClick={() => removeFromWishlist(book)}
                    className="absolute right-2.5 top-2.5 z-10 rounded-full bg-void/70 p-2 backdrop-blur hover:bg-void"
                    aria-label="Remove from wishlist"
                  >
                    <Heart size={15} className="fill-ember text-ember" />
                  </button>
                  <Link to={`/books/${book._id}`}>
                    <BookCover book={book} className="aspect-[2/3] w-full rounded-sm" />
                    <p className="mt-2 line-clamp-2 text-sm text-bone">{book.title}</p>
                    <p className="text-xs text-ash">{book.author}</p>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
