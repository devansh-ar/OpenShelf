"use client";

export default function BookmarkButton({ isBookmarked, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`p-2 rounded-lg transition-all duration-200 ${
        isBookmarked
          ? "text-yellow-400 drop-shadow-[0_0_6px_rgba(250,204,21,0.4)]"
          : "text-gray-600 hover:text-yellow-400"
      }`}
      title={isBookmarked ? "Remove bookmark" : "Bookmark"}
    >
      <svg className="w-5 h-5" fill={isBookmarked ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
      </svg>
    </button>
  );
}
