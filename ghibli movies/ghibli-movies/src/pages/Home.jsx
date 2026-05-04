import { useState, useEffect, useMemo, useCallback } from "react";
import { useLocation } from "react-router-dom";
import MovieList from "../components/MovieList";
import SkeletonCard from "../components/SkeletonCard";
import ErrorMessage from "../components/ErrorMessage";
import { fetchAllFilms } from "../services/ghibliApi";

/**
 * Home page — fetches all Ghibli films, supports debounced search filtering,
 * and renders a responsive grid with skeleton loading states.
 *
 * @param {string}   searchQuery  - Live search query from Navbar
 * @param {Function} setSearch    - Setter to sync Navbar input when navigating here with state
 */
export default function Home({ searchQuery, setSearch }) {
  const location = useLocation();

  const [films, setFilms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Debounced query — only filter after user stops typing for 300 ms
  const [debouncedQuery, setDebouncedQuery] = useState(searchQuery);

  // Sync query from router state (e.g. search submitted from detail page)
  useEffect(() => {
    if (location.state?.query !== undefined) {
      setSearch(location.state.query);
    }
  }, [location.state, setSearch]);

  // Debounce the search query
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch films on mount
  const loadFilms = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAllFilms();
      // Sort by release date descending (newest first)
      data.sort((a, b) => Number(b.release_date) - Number(a.release_date));
      setFilms(data);
    } catch (err) {
      setError(err.message || "Failed to load films.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFilms();
  }, [loadFilms]);

  // Client-side search filter
  const filteredFilms = useMemo(() => {
    if (!debouncedQuery.trim()) return films;
    const q = debouncedQuery.toLowerCase();
    return films.filter(
      (f) =>
        f.title?.toLowerCase().includes(q) ||
        f.original_title?.toLowerCase().includes(q) ||
        f.director?.toLowerCase().includes(q),
    );
  }, [films, debouncedQuery]);

  // --- Render ---

  if (error) {
    return <ErrorMessage message={error} onRetry={loadFilms} />;
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
      {/* Hero header */}
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
          Studio Ghibli Films
        </h1>
        <p className="text-gray-400 text-sm">
          {loading
            ? "Fetching the collection…"
            : `${filteredFilms.length} film${filteredFilms.length !== 1 ? "s" : ""}${debouncedQuery ? ` matching "${debouncedQuery}"` : ""}`}
        </p>
      </div>

      {/* Grid */}
      {loading ? (
        <div
          className="grid gap-5"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
          }}
        >
          {Array.from({ length: 12 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <MovieList films={filteredFilms} query={debouncedQuery} />
      )}
    </main>
  );
}
