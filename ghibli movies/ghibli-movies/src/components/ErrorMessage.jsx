/**
 * ErrorMessage — displays a user-friendly error with a retry button.
 * @param {string}   message  - Error description
 * @param {Function} onRetry  - Callback to retry the failed operation
 */
export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 text-center px-4">
      <span className="text-5xl">⚠️</span>
      <h2 className="text-white text-xl font-semibold">Something went wrong</h2>
      <p className="text-gray-400 text-sm max-w-md">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-2 px-6 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-semibold
                     rounded-full transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
