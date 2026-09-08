export default function GenreChips({ genres, active, onSelect }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onSelect("")}
        className={`rounded-full border px-3.5 py-1.5 text-xs uppercase tracking-wide transition-colors ${
          active === ""
            ? "border-ember bg-ember/10 text-ember"
            : "border-hairline text-ash hover:border-bone/40 hover:text-bone"
        }`}
      >
        All
      </button>
      {genres.map((g) => (
        <button
          key={g}
          onClick={() => onSelect(g)}
          className={`rounded-full border px-3.5 py-1.5 text-xs uppercase tracking-wide transition-colors ${
            active === g
              ? "border-ember bg-ember/10 text-ember"
              : "border-hairline text-ash hover:border-bone/40 hover:text-bone"
          }`}
        >
          {g}
        </button>
      ))}
    </div>
  );
}
