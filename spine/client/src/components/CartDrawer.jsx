import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { X, Minus, Plus, Trash2 } from "lucide-react";
import BookCover from "./BookCover.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { api } from "../lib/api.js";

export default function CartDrawer() {
  const { cart, count, subtotal, drawerOpen, setDrawerOpen, updateQuantity, removeItem, refresh } =
    useCart();
  const { token } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    function handleKey(e) {
      if (e.key === "Escape") setDrawerOpen(false);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [setDrawerOpen]);

  async function handleCheckout() {
    setCheckingOut(true);
    try {
      const { order } = await api.checkout(token);
      await refresh();
      setDrawerOpen(false);
      navigate("/checkout", { state: { order } });
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-50 bg-black/60"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.45, ease: [0.19, 1, 0.22, 1] }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col border-l border-hairline bg-ink"
          >
            <div className="flex items-center justify-between border-b border-hairline p-5">
              <h2 className="font-display text-lg uppercase text-bone">
                Your cart {count > 0 && `(${count})`}
              </h2>
              <button onClick={() => setDrawerOpen(false)} className="text-ash hover:text-bone">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {cart.length === 0 ? (
                <p className="mt-10 text-center text-sm text-ash">Your cart is empty.</p>
              ) : (
                <ul className="space-y-4">
                  {cart.map((item) => (
                    <li key={item.book._id} className="flex gap-3">
                      <BookCover book={item.book} className="h-24 w-16 shrink-0 rounded-sm" />
                      <div className="flex flex-1 flex-col">
                        <p className="line-clamp-2 text-sm font-medium text-bone">
                          {item.book.title}
                        </p>
                        <p className="text-xs text-ash">{item.book.author}</p>
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="flex items-center gap-2 rounded-full border border-hairline px-2 py-1">
                            <button
                              onClick={() => updateQuantity(item.book._id, Math.max(1, item.quantity - 1))}
                              className="text-ash hover:text-bone"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="w-4 text-center text-xs text-bone">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.book._id, item.quantity + 1)}
                              className="text-ash hover:text-bone"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                          <span className="font-display text-sm text-ember">
                            ${(item.book.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => removeItem(item.book._id)}
                        className="self-start text-ash hover:text-ember"
                        aria-label="Remove"
                      >
                        <Trash2 size={15} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-hairline p-5">
                <div className="mb-4 flex items-center justify-between text-sm text-ash">
                  <span>Subtotal</span>
                  <span className="font-display text-lg text-bone">${subtotal.toFixed(2)}</span>
                </div>
                <button
                  onClick={handleCheckout}
                  disabled={checkingOut}
                  className="w-full rounded-sm bg-ember py-3 text-sm font-semibold uppercase tracking-wide text-void transition-colors hover:bg-ember/90 disabled:opacity-60"
                >
                  {checkingOut ? "Placing order…" : "Checkout"}
                </button>
                <p className="mt-2 text-center text-[0.65rem] text-ash">
                  Demo checkout — no payment is processed.
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
