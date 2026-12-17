# Spine — an online bookstore

A full-stack bookstore with a real 96-book catalog (live cover art from Open
Library, no placeholder images needed), search/filter/sort, a shopping cart,
wishlist, reviews, and a mock checkout. Visual identity is matched to
Pranav's portfolio — Anton + Space Grotesk, the ember/cyan/amber-on-void
palette, film grain and vignette, and Framer Motion animation throughout.

- **Frontend:** React (Vite) + Tailwind CSS + Framer Motion
- **Backend:** Node + Express + MongoDB (Mongoose) + JWT auth
<img width="1917" height="1091" alt="Screenshot 2026-09-08 192000" src="https://github.com/user-attachments/assets/995f2174-97e5-47ab-a09d-5bf7ba317fa3" />
<img width="1907" height="1090" alt="Screenshot 2026-09-08 192014" src="https://github.com/user-attachments/assets/c95ef248-233e-4a97-bdf9-5fe742120fe3" />
<img width="1917" height="1088" alt="Screenshot 2026-09-08 192107" src="https://github.com/user-attachments/assets/4f67f93c-b52e-42fd-93f8-ec721659346c" />
<img width="1917" height="1091" alt="Screenshot 2026-09-08 192119" src="https://github.com/user-attachments/assets/122076b1-8982-4018-bc86-a51558f365f0" />

---

## 1. Prerequisite

- Node.js 20.19+
- A MongoDB database. **You can reuse the same Atlas cluster you already set
  up for Runway** — no new signup needed, just point the connection string
  at a different database name (`/spine` instead of `/runway`).

## 2. Set up the backend

```bash
cd server
npm install
cp .env.example .env
```

Open `.env` and fill in:
- `MONGO_URI` — same Atlas cluster as before, database name changed to `spine`
- `JWT_SECRET` — reuse your Runway one, or generate a new random string

Then seed the catalog (96 books, sample reviews, and two demo orders):

```bash
npm run seed
```

Then start the server:

```bash
npm run dev
```

You should see `MongoDB connected` and `Spine API listening on http://localhost:5001`.

## 3. Set up the frontend

In a **second terminal**:

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5174`.

## 4. Log in

Use the seeded demo account, or register your own:
- email: `demo@spine.dev`
- password: `spine1234`

The demo account already has reviews, a wishlist, and two past orders on it.

---

## Project structure

```
spine/
├── server/
│   ├── server.js
│   └── src/
│       ├── models/        User, Book, Review, Order
│       ├── controllers/   auth, books, cart, wishlist, orders
│       ├── routes/
│       ├── middleware/    JWT auth guard
│       └── seed.js        96-book catalog + sample reviews/orders
│
└── client/
    └── src/
        ├── context/       Auth, Cart, Toast
        ├── hooks/         useWishlist (shared across pages)
        ├── lib/api.js
        ├── components/    Navbar, CartDrawer, BookCard, BookCover,
        │                   StarRating, GenreChips, RevealOnScroll
        └── pages/          Home, Catalog, BookDetail, Checkout, Profile,
                             Login, Register
```

## The cinematic arrival

First-time visitors who aren't logged in land on `Arrival.jsx` instead of
the normal homepage: a scroll-scrubbed video (`client/public/video/approach.mp4`)
of a camera walking toward the bookstore's door, with a login form that
fades in once the door fills the frame. Logging in there triggers a warm
light-burst transition ("the door opening") into the real catalog.

This only plays **once per browser** — it's driven by a `spine_intro_seen`
flag in localStorage, set the moment someone logs in, registers, or clicks
"Skip intro." Anyone already logged in, or who's seen it before, goes
straight to the normal Home page. There's no way to force a replay short
of clearing localStorage — that's intentional, so it never becomes friction
for a returning visitor.

A couple of engineering notes if you dig into `Arrival.jsx`:
- The video is scrubbed frame-by-frame from scroll position (`video.currentTime`
  driven by `scrollYProgress`), not autoplayed — the same technique your
  portfolio uses for its pinned scroll scenes, just applied to real video
  instead of a static image.
- The "door opening" is a warm radial burst that expands from roughly where
  the handle sits, rather than literal swinging door panels — panel shapes
  matched pixel-for-pixel to the video would only line up at one exact
  viewport size, since `object-fit: cover` crops the footage differently
  per screen. The burst reads just as cinematically and holds up at any
  window size.
- "Forgot password" is present in the UI (as your concept called for) but
  shows a toast rather than sending an email — there's no email-sending
  service wired into this project, the same way checkout has no real
  payment processor.

## Design notes

- **Cover art** is fetched live at `https://covers.openlibrary.org/b/isbn/{isbn}-L.jpg`
  using each book's real ISBN — nothing is stored or shipped as an image
  file. If a given ISBN has no cover on file, `BookCover.jsx` falls back to
  a generated on-brand placeholder (title/author on a hue-rotated gradient)
  rather than a broken image.
- **Checkout is a mock.** It creates a real `Order` document in your
  database and clears the cart, but no payment is collected or processed —
  there's no card entry anywhere in the app. This is intentional: this is a
  portfolio piece, not a live store.
- **Reviews** roll into a book's running average rating server-side, the
  same way the seed script backfills ratings for its sample reviews.

## API reference

| Method | Route                          | Auth | Description                     |
|--------|----------------------------------|------|----------------------------------|
| POST   | `/api/auth/register`            | –    | Create an account               |
| POST   | `/api/auth/login`                | –    | Log in                          |
| GET    | `/api/auth/me`                   | ✓    | Current user                    |
| GET    | `/api/books`                     | –    | List (search/genre/sort/page)   |
| GET    | `/api/books/featured`            | –    | Featured picks                  |
| GET    | `/api/books/genres`              | –    | Genre list                      |
| GET    | `/api/books/:id`                 | –    | Detail + reviews                |
| POST   | `/api/books/:id/reviews`         | ✓    | Add a review                    |
| GET    | `/api/cart`                      | ✓    | Current cart                    |
| POST   | `/api/cart/add`                  | ✓    | Add item                        |
| PUT    | `/api/cart/:bookId`               | ✓    | Update quantity                 |
| DELETE | `/api/cart/:bookId`               | ✓    | Remove item                     |
| GET    | `/api/wishlist`                  | ✓    | Current wishlist                |
| POST   | `/api/wishlist/:bookId/toggle`   | ✓    | Add/remove from wishlist        |
| POST   | `/api/orders`                    | ✓    | Checkout (mock)                 |
| GET    | `/api/orders`                    | ✓    | Order history                   |

## Deploying (optional)

Same pattern as Runway: frontend on Vercel (set `VITE_API_URL`), backend on
Render or Railway (set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`), database on
the same Atlas cluster.

## Known trade-offs

- Checkout is mock, as noted above — no real payment gateway is integrated.
- The catalog is read-only via the API (no admin panel to add/edit books);
  the catalog is managed entirely through `seed.js`. A real store would add
  an admin role and inventory management routes.
