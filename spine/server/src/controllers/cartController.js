import User from "../models/User.js";
import Book from "../models/Book.js";

async function populatedCart(userId) {
  const user = await User.findById(userId).populate("cart.book");
  // Drop any cart entries whose book was deleted from the catalog
  return user.cart.filter((item) => item.book);
}

export async function getCart(req, res) {
  try {
    const cart = await populatedCart(req.user._id);
    res.json({ cart });
  } catch (err) {
    res.status(500).json({ message: "Could not load your cart.", error: err.message });
  }
}

export async function addToCart(req, res) {
  try {
    const { bookId, quantity = 1 } = req.body;

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Book not found." });

    const user = await User.findById(req.user._id);
    const existing = user.cart.find((item) => item.book.toString() === bookId);

    if (existing) {
      existing.quantity += quantity;
    } else {
      user.cart.push({ book: bookId, quantity });
    }

    await user.save();
    res.status(201).json({ cart: await populatedCart(req.user._id) });
  } catch (err) {
    res.status(500).json({ message: "Could not add that to your cart.", error: err.message });
  }
}

export async function updateCartItem(req, res) {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: "Quantity must be at least 1." });
    }

    const user = await User.findById(req.user._id);
    const item = user.cart.find((item) => item.book.toString() === req.params.bookId);
    if (!item) return res.status(404).json({ message: "That item isn't in your cart." });

    item.quantity = quantity;
    await user.save();
    res.json({ cart: await populatedCart(req.user._id) });
  } catch (err) {
    res.status(500).json({ message: "Could not update your cart.", error: err.message });
  }
}

export async function removeFromCart(req, res) {
  try {
    const user = await User.findById(req.user._id);
    user.cart = user.cart.filter((item) => item.book.toString() !== req.params.bookId);
    await user.save();
    res.json({ cart: await populatedCart(req.user._id) });
  } catch (err) {
    res.status(500).json({ message: "Could not update your cart.", error: err.message });
  }
}
