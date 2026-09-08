import Book, { GENRES } from "../models/Book.js";
import Review from "../models/Review.js";

const SORTS = {
  newest: { createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  rating: { rating: -1 },
  title: { title: 1 },
};

export async function listBooks(req, res) {
  try {
    const { search, genre, sort = "newest", page = 1, limit = 24 } = req.query;

    const query = {};
    if (genre && GENRES.includes(genre)) query.genre = genre;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(60, Math.max(1, parseInt(limit, 10) || 24));

    const [books, total] = await Promise.all([
      Book.find(query)
        .sort(SORTS[sort] || SORTS.newest)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Book.countDocuments(query),
    ]);

    res.json({ books, total, page: pageNum, pages: Math.ceil(total / limitNum) });
  } catch (err) {
    res.status(500).json({ message: "Could not load books.", error: err.message });
  }
}

export async function getFeatured(req, res) {
  try {
    let books = await Book.find({ featured: true }).limit(8);
    if (books.length === 0) {
      books = await Book.find().sort({ rating: -1 }).limit(8);
    }
    res.json({ books });
  } catch (err) {
    res.status(500).json({ message: "Could not load featured books.", error: err.message });
  }
}

export async function getGenres(req, res) {
  res.json({ genres: GENRES });
}

export async function getBook(req, res) {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found." });

    const reviews = await Review.find({ book: book._id }).sort({ createdAt: -1 });
    res.json({ book, reviews });
  } catch (err) {
    res.status(500).json({ message: "Could not load this book.", error: err.message });
  }
}

export async function addReview(req, res) {
  try {
    const { rating, comment } = req.body;
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found." });

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5." });
    }

    const review = await Review.create({
      book: book._id,
      user: req.user._id,
      name: req.user.name,
      rating,
      comment,
    });

    // Roll the new review into the book's running average
    const newCount = book.ratingCount + 1;
    const newAvg = (book.rating * book.ratingCount + rating) / newCount;
    book.rating = Math.round(newAvg * 10) / 10;
    book.ratingCount = newCount;
    await book.save();

    res.status(201).json({ review, book });
  } catch (err) {
    res.status(500).json({ message: "Could not add your review.", error: err.message });
  }
}
