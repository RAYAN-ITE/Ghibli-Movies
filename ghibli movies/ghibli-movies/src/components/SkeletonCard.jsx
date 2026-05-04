/**
 * SkeletonCard — placeholder card shown while films are loading.
 * Mimics the shape of MovieCard with a shimmer animation.
 */
export default function SkeletonCard() {
  return (
    <div className="rounded-xl overflow-hidden bg-gray-900 border border-gray-800 animate-pulse">
      {/* Poster placeholder */}
      <div className="aspect-[2/3] bg-gray-800" />
      {/* Text placeholders */}
      <div className="p-3 space-y-2">
        <div className="h-3 bg-gray-700 rounded w-4/5" />
        <div className="h-3 bg-gray-700 rounded w-3/5" />
        <div className="h-3 bg-gray-800 rounded w-2/5" />
      </div>
    </div>
  );
}
