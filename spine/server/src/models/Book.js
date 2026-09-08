import mongoose from "mongoose";

export const GENRES = [
  "Fiction",
  "Sci-Fi",
  "Fantasy",
  "Mystery",
  "Romance",
  "Horror",
  "Biography",
  "History",
  "Self-Help",
  "Poetry",
  "Young Adult",
  "Non-Fiction",
];

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    genre: { type: String, enum: GENRES, required: true },
    price: { type: Number, required: true, min: 0 },
    isbn: { type: String, trim: true },
    description: { type: String, default: "" },
    publishedYear: { type: Number },
    pages: { type: Number },
    stock: { type: Number, default: 25 },
    featured: { type: Boolean, default: false },
    rating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

bookSchema.index({ title: "text", author: "text" });

// Cover art is fetched live from Open Library's public cover API by ISBN,
// so no image files need to ship with the project. The frontend falls back
// to a generated placeholder if a given ISBN has no cover on file.
bookSchema.virtual("coverUrl").get(function () {
  return this.isbn ? `https://covers.openlibrary.org/b/isbn/${this.isbn}-L.jpg` : null;
});
bookSchema.set("toJSON", { virtuals: true });

export default mongoose.model("Book", bookSchema);
