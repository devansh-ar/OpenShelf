"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  getResource,
  toggleUpvote,
  toggleBookmark,
  deleteResource,
} from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { TYPE_COLORS } from "@/lib/constants";
import UpvoteButton from "@/components/UpvoteButton";
import BookmarkButton from "@/components/BookmarkButton";

export default function ResourceDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await getResource(id);
        setResource(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  async function handleUpvote() {
    if (!user) return alert("Please login to upvote");
    try {
      const res = await toggleUpvote(id);
      setResource({
        ...resource,
        is_upvoted: res.upvoted,
        upvote_count: resource.upvote_count + (res.upvoted ? 1 : -1),
      });
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleBookmark() {
    if (!user) return alert("Please login to bookmark");
    try {
      const res = await toggleBookmark(id);
      setResource({ ...resource, is_bookmarked: res.bookmarked });
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this resource?")) return;
    try {
      await deleteResource(id);
      router.push("/browse");
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!resource) {
    return <p className="text-center text-gray-500 py-12">Resource not found.</p>;
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-[#16161f] rounded-xl border border-white/10 p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-4">
              <span
                className={`text-sm font-medium px-3 py-1 rounded-full ${
                  TYPE_COLORS[resource.type] || TYPE_COLORS.Other
                }`}
              >
                {resource.type}
              </span>
              <span className="text-sm text-gray-500">
                {resource.category}
              </span>
            </div>
            <h1 className="text-3xl font-bold text-white mb-3">
              {resource.title}
            </h1>
            <p className="text-gray-400 mb-6 leading-relaxed">{resource.description}</p>

            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40"
            >
              Visit Resource
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>

            {resource.tags && resource.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-6">
                {resource.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-sm bg-white/5 text-gray-400 px-3 py-1 rounded-full border border-white/10"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center gap-4 mt-6 text-sm text-gray-500">
              <Link
                href={`/profile/${resource.user_id}`}
                className="hover:text-indigo-400 transition-colors"
              >
                by {resource.user_name}
              </Link>
              <span>
                {new Date(resource.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-3">
            <UpvoteButton
              count={resource.upvote_count}
              isUpvoted={resource.is_upvoted}
              onClick={handleUpvote}
            />
            <BookmarkButton
              isBookmarked={resource.is_bookmarked}
              onClick={handleBookmark}
            />
          </div>
        </div>

        {/* Owner actions */}
        {user && user.id === resource.user_id && (
          <div className="flex gap-4 mt-6 pt-6 border-t border-white/10">
            <Link
              href={`/submit?edit=${resource.id}`}
              className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Edit
            </Link>
            <button
              onClick={handleDelete}
              className="text-sm text-red-400 hover:text-red-300 transition-colors"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
