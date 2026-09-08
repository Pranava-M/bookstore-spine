import User from "../models/User.js";
import Order from "../models/Order.js";

// This is a portfolio-scoped mock checkout: it snapshots the current cart
// into an Order document and clears the cart. No payment is actually
// processed — there's no card entry and nothing is charged.
export async function checkout(req, res) {
  try {
    const user = await User.findById(req.user._id).populate("cart.book");

    if (user.cart.length === 0) {
      return res.status(400).json({ message: "Your cart is empty." });
    }

    const items = user.cart
      .filter((item) => item.book)
      .map((item) => ({
        book: item.book._id,
        title: item.book.title,
        author: item.book.author,
        isbn: item.book.isbn,
        price: item.book.price,
        quantity: item.quantity,
      }));

    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const order = await Order.create({ user: user._id, items, total });

    user.cart = [];
    await user.save();

    res.status(201).json({ order });
  } catch (err) {
    res.status(500).json({ message: "Could not complete checkout.", error: err.message });
  }
}

export async function listOrders(req, res) {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: "Could not load your orders.", error: err.message });
  }
}
