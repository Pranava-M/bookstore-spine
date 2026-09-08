import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "../lib/api.js";
import { useAuth } from "./AuthContext.jsx";
import { useToast } from "./ToastContext.jsx";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { token, user } = useAuth();
  const { showToast } = useToast();
  const [cart, setCart] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const refresh = useCallback(async () => {
    if (!token) {
      setCart([]);
      return;
    }
    try {
      const { cart } = await api.getCart(token);
      setCart(cart);
    } catch {
      // Silent — the navbar just shows an empty cart if this fails
    }
  }, [token]);

  useEffect(() => {
    refresh();
  }, [user, refresh]);

  async function addToCart(book, quantity = 1) {
    if (!token) {
      showToast("Log in to add books to your cart.", "error");
      return;
    }
    try {
      const { cart } = await api.addToCart(token, { bookId: book._id, quantity });
      setCart(cart);
      showToast(`Added "${book.title}" to your cart.`);
      setDrawerOpen(true);
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  async function updateQuantity(bookId, quantity) {
    const previous = cart;
    setCart((prev) => prev.map((i) => (i.book._id === bookId ? { ...i, quantity } : i)));
    try {
      const { cart } = await api.updateCartItem(token, bookId, { quantity });
      setCart(cart);
    } catch (err) {
      setCart(previous);
      showToast(err.message, "error");
    }
  }

  async function removeItem(bookId) {
    const previous = cart;
    setCart((prev) => prev.filter((i) => i.book._id !== bookId));
    try {
      const { cart } = await api.removeFromCart(token, bookId);
      setCart(cart);
    } catch (err) {
      setCart(previous);
      showToast(err.message, "error");
    }
  }

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.book.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        count,
        subtotal,
        drawerOpen,
        setDrawerOpen,
        addToCart,
        updateQuantity,
        removeItem,
        refresh,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside a CartProvider");
  return ctx;
}
