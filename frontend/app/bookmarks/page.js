"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getBookmarks, toggleBookmark, toggleUpvote } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import ResourceCard from "@/components/ResourceCard";

export default function BookmarksPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      loadBookmarks();
    }
  }, [user, authLoading]);

  async function loadBookmarks() {
    try {
      const data = await getBookmarks();
      setResources(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpvote(resourceId) {
    try {
      const res = await toggleUpvote(resourceId);
      setResources(
        resources.map((r) =>
          r.id === resourceId
            ? {
                ...r,
                is_upvoted: res.upvoted,
                upvote_count: r.upvote_count + (res.upvoted ? 1 : -1),
              }
            : r
        )
      );
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleBookmark(resourceId) {
    try {
      await toggleBookmark(resourceId);
      setResources(resources.filter((r) => r.id !== resourceId));
    } catch (err) {
      alert(err.message);
    }
  }

  if (authLoading) return null;
  if (!user) return null;

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">My Bookmarks</h1>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
        </div>
      ) : resources.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto mb-4 bg-white/5 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
            </svg>
          </div>
          <p className="text-gray-500">
            No bookmarks yet. Browse resources and bookmark the ones you like!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resources.map((resource) => (
            <ResourceCard
              key={resource.id}
              resource={resource}
              onUpvote={handleUpvote}
              onBookmark={handleBookmark}
            />
          ))}
        </div>
      )}
    </div>
  );
}
