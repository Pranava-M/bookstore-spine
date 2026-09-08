import { useState } from "react";

function hueFor(text) {
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = text.charCodeAt(i) + ((hash << 5) - hash);
  return Math.abs(hash) % 360;
}

export default function BookCover({ book, className = "" }) {
  const [status, setStatus] = useState(book.coverUrl ? "loading" : "missing");

  const showImage = book.coverUrl && status !== "missing";

  return (
    <div className={`relative overflow-hidden bg-ink ${className}`}>
      {showImage && (
        <img
          src={book.coverUrl}
          alt={`Cover of ${book.title}`}
          className={`h-full w-full object-cover transition-opacity duration-500 ${
            status === "loaded" ? "opacity-100" : "opacity-0"
          }`}
          onLoad={(e) => {
            // Open Library returns a tiny placeholder image (not a 404) when
            // it has no cover for an ISBN, so a real network error alone
            // isn't enough to detect a miss — check the actual pixel size too.
            if (e.target.naturalWidth <= 1) setStatus("missing");
            else setStatus("loaded");
          }}
          onError={() => setStatus("missing")}
        />
      )}

      {status !== "loaded" && (
        <div
          className="absolute inset-0 flex flex-col justify-between p-4"
          style={{
            background: `linear-gradient(155deg, #ff6a1b, #34c6e6)`,
            filter: `hue-rotate(${hueFor(book.genre || book.title)}deg) saturate(0.75) brightness(0.55)`,
          }}
        >
          <div className="absolute inset-y-0 left-0 w-[6px] bg-black/25" />
          <p className="relative font-display text-[0.6rem] uppercase tracking-[0.2em] text-bone/70">
            {book.genre}
          </p>
          <div className="relative">
            <p className="font-display text-lg uppercase leading-tight text-bone line-clamp-4">
              {book.title}
            </p>
            <p className="mt-1.5 text-xs text-bone/70">{book.author}</p>
          </div>
        </div>
      )}
    </div>
  );
}
