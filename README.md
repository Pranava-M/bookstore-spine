# Spine — Online Bookstore

A full-stack online bookstore built with the **MERN** stack. It has a 96-book catalog with real cover art from
Open Library, search, filters and sorting, a cart, a wishlist, reviews and a mock checkout, wrapped in a
cinematic, animated interface.

<img width="1917" alt="Spine home page" src="https://github.com/user-attachments/assets/995f2174-97e5-47ab-a09d-5bf7ba317fa3" />

## Features

- **Catalog** — 96 books with search, genre filters and sorting by price, rating and title.
- **Book pages** — description, ratings and reader reviews; signed-in readers can write their own.
- **Cart and checkout** — a slide-out cart drawer and a mock checkout that creates real orders.
- **Accounts** — registration and login with JWT authentication, protected routes, a profile with order history and a wishlist.
- **Cinematic arrival** — first-time visitors land on a scroll-scrubbed video of a walk up to the shop door, with the login form fading in as the door fills the frame. It plays once per browser.
- **Motion** — page transitions, scroll reveals and animated numbers with Framer Motion.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React (Vite), Tailwind CSS, Framer Motion, React Router |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Auth | JSON Web Tokens, bcrypt password hashing |

## Getting started

Requires Node.js 20.19+ and a MongoDB database (a free MongoDB Atlas cluster works).

```bash
git clone https://github.com/Pranava-M/bookstore-spine.git
cd bookstore-spine/spine

# 1. API
cd server
npm install
cp .env.example .env        # set MONGO_URI and JWT_SECRET
npm run seed                # 96 books, sample reviews and a demo account
npm run dev                 # http://localhost:5001

# 2. Web app (in a second terminal)
cd ../client
npm install
cp .env.example .env
npm run dev                 # http://localhost:5174
```

Sign in with the seeded demo account `demo@spine.dev` / `spine1234`, or register a new one.

## Environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `MONGO_URI` | server | MongoDB connection string |
| `JWT_SECRET` | server | Secret used to sign login tokens |
| `CLIENT_URL` | server | Allowed origin for CORS (default `http://localhost:5174`) |
| `PORT` | server | API port (default `5001`) |

## Project structure

```text
spine/
├── server/
│   ├── server.js
│   └── src/
│       ├── models/         User, Book, Review, Order
│       ├── controllers/    auth, books, cart, wishlist, orders
│       ├── routes/
│       ├── middleware/     JWT auth guard
│       └── seed.js         catalog, reviews and demo data
└── client/
    └── src/
        ├── pages/          Arrival, Home, Catalog, BookDetail, Checkout, Profile, Login, Register
        ├── components/     Navbar, CartDrawer, BookCard, StarRating, ...
        ├── context/        Auth, Cart, Toast
        └── lib/api.js
```

The full walkthrough, including notes on how the arrival scene works, is in [spine/README.md](spine/README.md).

---

### Author

**Pranav Machireddy** — B.Tech Computer Science and Engineering, Amrita Vishwa Vidyapeetham  
[Portfolio](https://pranav-machireddy.netlify.app) · [LinkedIn](https://www.linkedin.com/in/pranav-machireddy-554163311) · [GitHub](https://github.com/Pranava-M)
