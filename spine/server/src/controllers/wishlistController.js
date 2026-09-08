import User from "../models/User.js";
import Book from "../models/Book.js";

export async function getWishlist(req, res) {
  try {
    const user = await User.findById(req.user._id).populate("wishlist");
    res.json({ wishlist: user.wishlist });
  } catch (err) {
    res.status(500).json({ message: "Could not load your wishlist.", error: err.message });
  }
}

export async function toggleWishlist(req, res) {
  try {
    const book = await Book.findById(req.params.bookId);
    if (!book) return res.status(404).json({ message: "Book not found." });

    const user = await User.findById(req.user._id);
    const index = user.wishlist.findIndex((id) => id.toString() === req.params.bookId);

    let added;
    if (index === -1) {
      user.wishlist.push(req.params.bookId);
      added = true;
    } else {
      user.wishlist.splice(index, 1);
      added = false;
    }

    await user.save();
    res.json({ added });
  } catch (err) {
    res.status(500).json({ message: "Could not update your wishlist.", error: err.message });
  }
}
