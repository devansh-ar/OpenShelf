"use client";

import { CATEGORIES } from "@/lib/constants";

export default function CategoryFilter({ selected, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onChange("")}
        className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
          selected === ""
            ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/30"
            : "bg-white/5 text-gray-400 border border-white/10 hover:border-white/20 hover:text-gray-300"
        }`}
      >
        All
      </button>
      {CATEGORIES.map((cat) => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
            selected === cat
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/30"
              : "bg-white/5 text-gray-400 border border-white/10 hover:border-white/20 hover:text-gray-300"
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
