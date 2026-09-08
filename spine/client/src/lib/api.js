const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

async function request(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = {};
  try {
    data = await res.json();
  } catch {
    // No JSON body — fine.
  }

  if (!res.ok) {
    throw new Error(data.message || "Something went wrong. Please try again.");
  }

  return data;
}

export const api = {
  register: (payload) => request("/auth/register", { method: "POST", body: payload }),
  login: (payload) => request("/auth/login", { method: "POST", body: payload }),
  me: (token) => request("/auth/me", { token }),

  listBooks: (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""))
    ).toString();
    return request(`/books${qs ? `?${qs}` : ""}`);
  },
  getFeatured: () => request("/books/featured"),
  getGenres: () => request("/books/genres"),
  getBook: (id) => request(`/books/${id}`),
  addReview: (token, id, payload) =>
    request(`/books/${id}/reviews`, { method: "POST", body: payload, token }),

  getCart: (token) => request("/cart", { token }),
  addToCart: (token, payload) => request("/cart/add", { method: "POST", body: payload, token }),
  updateCartItem: (token, bookId, payload) =>
    request(`/cart/${bookId}`, { method: "PUT", body: payload, token }),
  removeFromCart: (token, bookId) => request(`/cart/${bookId}`, { method: "DELETE", token }),

  getWishlist: (token) => request("/wishlist", { token }),
  toggleWishlist: (token, bookId) =>
    request(`/wishlist/${bookId}/toggle`, { method: "POST", token }),

  checkout: (token) => request("/orders", { method: "POST", token }),
  listOrders: (token) => request("/orders", { token }),
};
