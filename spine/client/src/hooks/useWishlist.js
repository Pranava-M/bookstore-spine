import { useState, useEffect, useCallback } from "react";
import { api } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

export function useWishlist() {
  const { token, user } = useAuth();
  const { showToast } = useToast();
  const [ids, setIds] = useState(new Set());

  const refresh = useCallback(async () => {
    if (!token) {
      setIds(new Set());
      return;
    }
    try {
      const { wishlist } = await api.getWishlist(token);
      setIds(new Set(wishlist.map((b) => b._id)));
    } catch {
      // Silent — hearts just default to un-filled
    }
  }, [token]);

  useEffect(() => {
    refresh();
  }, [user, refresh]);

  async function toggle(book) {
    if (!token) {
      showToast("Log in to save books to your wishlist.", "error");
      return;
    }
    const wasWishlisted = ids.has(book._id);
    setIds((prev) => {
      const next = new Set(prev);
      wasWishlisted ? next.delete(book._id) : next.add(book._id);
      return next;
    });
    try {
      await api.toggleWishlist(token, book._id);
    } catch (err) {
      setIds((prev) => {
        const next = new Set(prev);
        wasWishlisted ? next.add(book._id) : next.delete(book._id);
        return next;
      });
      showToast(err.message, "error");
    }
  }

  return { wishlistIds: ids, toggleWishlist: toggle, refreshWishlist: refresh };
}
