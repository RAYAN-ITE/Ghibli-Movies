import MovieCard from "./MovieCard";

/**
 * MovieList — renders a responsive grid of MovieCard components.
 * @param {Array}  films   - Array of film objects to display
 * @param {string} query   - Current search query (used for empty-state message)
 */
export default function MovieList({ films, query }) {
  if (films.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <span className="text-6xl mb-4">🎞️</span>
        <h2 className="text-white text-xl font-semibold mb-2">
          No films found
        </h2>
        <p className="text-gray-400 text-sm">
          {query
            ? `No results for "${query}". Try a different title.`
            : "No films available right now."}
        </p>
      </div>
    );
  }

  return (
    <div
      className="grid gap-5"
      style={{
        gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
      }}
    >
      {films.map((film) => (
        <MovieCard key={film.id} film={film} />
      ))}
    </div>
  );
}
