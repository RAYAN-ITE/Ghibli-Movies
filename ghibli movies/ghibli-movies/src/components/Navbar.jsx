import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

/**
 * Navbar — top navigation bar with logo, nav links, and a search input.
 * The search input is shown on all pages; submitting navigates to Home
 * with the query pre-filled via URL state.
 */
export default function Navbar({ onSearch, searchValue }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [inputValue, setInputValue] = useState(searchValue || "");

  // Keep local input in sync when parent clears the search
  useEffect(() => {
    setInputValue(searchValue || "");
  }, [searchValue]);

  function handleChange(e) {
    const val = e.target.value;
    setInputValue(val);
    // If already on home page, update search live
    if (location.pathname === "/") {
      onSearch?.(val);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    // Navigate to home and pass the query
    navigate("/", { state: { query: inputValue } });
    onSearch?.(inputValue);
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-gray-950/95 backdrop-blur-sm border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 shrink-0 group"
            onClick={() => onSearch?.("")}
          >
            <span className="text-2xl">🎬</span>
            <span className="text-white font-bold text-xl tracking-tight group-hover:text-red-400 transition-colors">
              GhibliVerse
            </span>
          </Link>

          {/* Nav links */}
          <div className="hidden sm:flex items-center gap-6">
            <Link
              to="/"
              onClick={() => onSearch?.("")}
              className="text-gray-300 hover:text-white text-sm font-medium transition-colors"
            >
              Home
            </Link>
          </div>

          {/* Search bar */}
          <form onSubmit={handleSubmit} className="flex-1 max-w-md">
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 pointer-events-none">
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
                    d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
                  />
                </svg>
              </span>
              <input
                type="text"
                value={inputValue}
                onChange={handleChange}
                placeholder="Search films…"
                className="w-full bg-gray-800 text-white placeholder-gray-500 rounded-full pl-10 pr-4 py-2 text-sm
                           border border-gray-700 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500
                           transition-all"
              />
              {inputValue && (
                <button
                  type="button"
                  onClick={() => {
                    setInputValue("");
                    onSearch?.("");
                  }}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-white transition-colors"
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
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </nav>
  );
}
