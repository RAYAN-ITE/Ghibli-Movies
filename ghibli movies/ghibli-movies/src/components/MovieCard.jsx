import { Link } from "react-router-dom";

/**
 * MovieCard — displays a single film as a card in the grid.
 * Shows poster image, title, release year, and RT score on hover.
 */
export default function MovieCard({ film }) {
  const {
    id,
    title,
    original_title,
    image,
    movie_banner,
    release_date,
    rt_score,
    description,
  } = film;

  // Fallback poster if image is missing
  const poster =
    image ||
    movie_banner ||
    "https://placehold.co/300x450/1f2937/9ca3af?text=No+Image";

  return (
    <Link
      to={`/movie/${id}`}
      className="group relative block rounded-xl overflow-hidden bg-gray-900 border border-gray-800
                 hover:border-red-500/60 transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl
                 hover:shadow-red-900/20 cursor-pointer"
    >
      {/* Poster image */}
      <div className="relative aspect-[2/3] overflow-hidden bg-gray-800">
        <img
          src={poster}
          alt={title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={(e) => {
            e.target.src =
              "https://placehold.co/300x450/1f2937/9ca3af?text=No+Image";
          }}
        />

        {/* Gradient overlay — always visible at bottom */}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/20 to-transparent" />

        {/* RT Score badge */}
        {rt_score && (
          <div
            className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm text-xs font-bold
                          px-2 py-1 rounded-full border border-gray-700 text-yellow-400"
          >
            ⭐ {rt_score}%
          </div>
        )}

        {/* Hover overlay with description */}
        <div
          className="absolute inset-0 bg-gray-950/90 opacity-0 group-hover:opacity-100
                        transition-opacity duration-300 flex flex-col justify-end p-4"
        >
          <p className="text-gray-300 text-xs line-clamp-3 leading-relaxed">
            {description}
          </p>
          <span className="mt-3 inline-block text-red-400 text-xs font-semibold tracking-wide uppercase">
            View Details →
          </span>
        </div>
      </div>

      {/* Card footer */}
      <div className="p-3">
        <h3 className="text-white font-semibold text-sm line-clamp-2 leading-snug group-hover:text-red-400 transition-colors">
          {title}
        </h3>
        {original_title && (
          <p className="text-gray-500 text-xs mt-0.5 truncate">
            {original_title}
          </p>
        )}
        <p className="text-gray-400 text-xs mt-1">{release_date}</p>
      </div>
    </Link>
  );
}
