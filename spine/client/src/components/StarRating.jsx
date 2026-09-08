import { useState } from "react";
import { Star } from "lucide-react";

export default function StarRating({ value = 0, count, size = 15, interactive = false, onChange }) {
  const [hovered, setHovered] = useState(0);
  const display = interactive && hovered ? hovered : value;

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex gap-0.5" onMouseLeave={() => setHovered(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            disabled={!interactive}
            onMouseEnter={() => interactive && setHovered(n)}
            onClick={() => interactive && onChange?.(n)}
            className={interactive ? "cursor-pointer" : "cursor-default"}
            aria-label={interactive ? `Rate ${n} star${n > 1 ? "s" : ""}` : undefined}
          >
            <Star
              size={size}
              className={n <= display ? "fill-amber text-amber" : "fill-transparent text-ash"}
            />
          </button>
        ))}
      </div>
      {typeof count === "number" && (
        <span className="text-xs text-ash">
          {value > 0 ? value.toFixed(1) : "New"} {count > 0 && `(${count})`}
        </span>
      )}
    </div>
  );
}
