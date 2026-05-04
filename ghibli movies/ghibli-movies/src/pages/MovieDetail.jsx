import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Spinner from "../components/Spinner";
import ErrorMessage from "../components/ErrorMessage";
import { fetchFilmById } from "../services/ghibliApi";

/**
 * MovieDetail page — shows full information for a single Ghibli film.
 * Accessed via /movie/:id
 */
export default function MovieDetail() {
  const { id } = useParams();

  const [film, setFilm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function loadFilm() {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchFilmById(id);
      setFilm(data);
    } catch (err) {
      setError(err.message || "Failed to load film details.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFilm();
    // Scroll to top when navigating to a new film
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  if (loading) return <Spinner message="Loading film details…" />;
  if (error) return <ErrorMessage message={error} onRetry={loadFilm} />;
  if (!film) return null;

  const {
    title,
    original_title,
    original_title_romanised,
    image,
    movie_banner,
    description,
    director,
    producer,
    release_date,
    running_time,
    rt_score,
  } = film;

  const poster =
    image || "https://placehold.co/300x450/1f2937/9ca3af?text=No+Image";
  const banner = movie_banner || poster;

  return (
    <main className="min-h-screen">
      {/* Banner / hero backdrop */}
      <div className="relative h-64 sm:h-80 md:h-96 overflow-hidden">
        <img
          src={banner}
          alt={`${title} banner`}
          className="w-full h-full object-cover object-center"
          onError={(e) => {
            e.target.style.display = "none";
          }}
        />
        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-gray-950/40 via-gray-950/60 to-gray-950" />
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 relative z-10 pb-16">
        <div className="flex flex-col sm:flex-row gap-8">
          {/* Poster */}
          <div className="shrink-0 w-40 sm:w-52 mx-auto sm:mx-0">
            <img
              src={poster}
              alt={title}
              className="w-full rounded-xl shadow-2xl border border-gray-700"
              onError={(e) => {
                e.target.src =
                  "https://placehold.co/300x450/1f2937/9ca3af?text=No+Image";
              }}
            />
          </div>

          {/* Info */}
          <div className="flex-1 pt-2">
            {/* Back link */}
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-gray-400 hover:text-white text-sm mb-4 transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back to films
            </Link>

            <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
              {title}
            </h1>

            {original_title && (
              <p className="text-gray-400 text-lg mt-1">
                {original_title}
                {original_title_romanised && (
                  <span className="text-gray-500 text-base ml-2">
                    ({original_title_romanised})
                  </span>
                )}
              </p>
            )}

            {/* Metadata badges */}
            <div className="flex flex-wrap gap-2 mt-4">
              {release_date && <Badge icon="📅" label={release_date} />}
              {running_time && (
                <Badge icon="⏱️" label={`${running_time} min`} />
              )}
              {rt_score && (
                <Badge icon="⭐" label={`${rt_score}% on RT`} highlight />
              )}
            </div>

            {/* Director / Producer */}
            <div className="mt-5 space-y-1">
              {director && (
                <p className="text-sm text-gray-300">
                  <span className="text-gray-500 font-medium">Director: </span>
                  {director}
                </p>
              )}
              {producer && (
                <p className="text-sm text-gray-300">
                  <span className="text-gray-500 font-medium">Producer: </span>
                  {producer}
                </p>
              )}
            </div>

            {/* Description */}
            {description && (
              <div className="mt-6">
                <h2 className="text-white font-semibold mb-2">Synopsis</h2>
                <p className="text-gray-300 text-sm leading-relaxed">
                  {description}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

/** Small inline badge component */
function Badge({ icon, label, highlight }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border
        ${
          highlight
            ? "bg-yellow-900/40 border-yellow-700/50 text-yellow-300"
            : "bg-gray-800 border-gray-700 text-gray-300"
        }`}
    >
      {icon} {label}
    </span>
  );
}
