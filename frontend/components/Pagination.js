"use client";

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className="px-3 py-2 rounded-lg border border-white/10 bg-white/5 text-gray-400 text-sm disabled:opacity-30 disabled:cursor-not-allowed hover:border-white/20 hover:text-white transition-all"
      >
        Previous
      </button>

      {Array.from({ length: totalPages }, (_, i) => i + 1)
        .filter(
          (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1
        )
        .map((p, idx, arr) => (
          <span key={p}>
            {idx > 0 && arr[idx - 1] !== p - 1 && (
              <span className="px-2 text-gray-600">...</span>
            )}
            <button
              onClick={() => onChange(p)}
              className={`px-3 py-2 rounded-lg text-sm transition-all ${
                p === page
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/30"
                  : "border border-white/10 bg-white/5 text-gray-400 hover:border-white/20 hover:text-white"
              }`}
            >
              {p}
            </button>
          </span>
        ))}

      <button
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className="px-3 py-2 rounded-lg border border-white/10 bg-white/5 text-gray-400 text-sm disabled:opacity-30 disabled:cursor-not-allowed hover:border-white/20 hover:text-white transition-all"
      >
        Next
      </button>
    </div>
  );
}
