"use client";

import Link from "next/link";
import { TYPE_COLORS } from "@/lib/constants";
import UpvoteButton from "./UpvoteButton";
import BookmarkButton from "./BookmarkButton";

export default function ResourceCard({ resource, onUpvote, onBookmark }) {
  return (
    <div className="bg-[#16161f] rounded-xl border border-white/10 p-5 hover:border-indigo-500/50 hover:shadow-lg hover:shadow-indigo-500/5 transition-all duration-300 group">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span
              className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                TYPE_COLORS[resource.type] || TYPE_COLORS.Other
              }`}
            >
              {resource.type}
            </span>
            <span className="text-xs text-gray-500">{resource.category}</span>
          </div>

          <Link
            href={`/resource/${resource.id}`}
            className="text-lg font-semibold text-gray-100 hover:text-indigo-400 line-clamp-1 transition-colors"
          >
            {resource.title}
          </Link>

          <p className="text-gray-500 text-sm mt-1 line-clamp-2">
            {resource.description}
          </p>

          {resource.tags && resource.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {resource.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs bg-white/5 text-gray-400 px-2 py-0.5 rounded border border-white/10"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-3 mt-3 text-xs text-gray-500">
            <span>by {resource.user_name}</span>
            <span>{new Date(resource.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-2">
          <UpvoteButton
            count={resource.upvote_count}
            isUpvoted={resource.is_upvoted}
            onClick={() => onUpvote && onUpvote(resource.id)}
          />
          <BookmarkButton
            isBookmarked={resource.is_bookmarked}
            onClick={() => onBookmark && onBookmark(resource.id)}
          />
        </div>
      </div>
    </div>
  );
}
