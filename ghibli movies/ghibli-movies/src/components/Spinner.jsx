/**
 * Spinner — full-page centered loading indicator.
 */
export default function Spinner({ message = "Loading…" }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
      <div className="w-12 h-12 rounded-full border-4 border-gray-700 border-t-red-500 animate-spin" />
      <p className="text-gray-400 text-sm">{message}</p>
    </div>
  );
}
