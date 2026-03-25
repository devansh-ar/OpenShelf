"use client";

export default function UpvoteButton({ count, isUpvoted, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center px-3 py-2 rounded-lg border transition-all duration-200 ${
        isUpvoted
          ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-400 shadow-sm shadow-indigo-500/20"
          : "bg-white/5 border-white/10 text-gray-500 hover:border-indigo-500/30 hover:text-indigo-400"
      }`}
    >
      <svg className="w-4 h-4" fill={isUpvoted ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
      </svg>
      <span className="text-sm font-medium">{count}</span>
    </button>
  );
}
