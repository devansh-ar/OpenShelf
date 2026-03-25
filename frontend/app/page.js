"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { getResources, toggleUpvote, toggleBookmark } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import ResourceCard from "@/components/ResourceCard";

export default function Home() {
  const { user } = useAuth();
  const [trending, setTrending] = useState([]);
  const [latest, setLatest] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [trendingData, latestData] = await Promise.all([
          getResources({ sort: "trending", per_page: 6 }),
          getResources({ sort: "newest", per_page: 6 }),
        ]);
        setTrending(trendingData.data || []);
        setLatest(latestData.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function updateResource(list, setList, resourceId, updates) {
    setList(
      list.map((r) => (r.id === resourceId ? { ...r, ...updates } : r))
    );
  }

  async function handleUpvote(resourceId, list, setList) {
    if (!user) return alert("Please login to upvote");
    try {
      const res = await toggleUpvote(resourceId);
      const resource = list.find((r) => r.id === resourceId);
      updateResource(list, setList, resourceId, {
        is_upvoted: res.upvoted,
        upvote_count: resource.upvote_count + (res.upvoted ? 1 : -1),
      });
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleBookmark(resourceId, list, setList) {
    if (!user) return alert("Please login to bookmark");
    try {
      const res = await toggleBookmark(resourceId);
      updateResource(list, setList, resourceId, {
        is_bookmarked: res.bookmarked,
      });
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div>
      {/* Hero */}
      <div className="text-center mb-16 pt-8">
        <div className="inline-block mb-4 px-4 py-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-400 text-sm font-medium">
          Community-Curated Learning
        </div>
        <h1 className="text-5xl font-bold mb-4 bg-gradient-to-b from-white to-gray-400 bg-clip-text text-transparent">
          Discover Free Learning
          <br />Resources
        </h1>
        <p className="text-lg text-gray-500 max-w-2xl mx-auto mb-8">
          A hub of free books, courses, tools, and notes.
          Share what helped you, discover what helps others.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            href="/browse"
            className="bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-500 font-medium transition-all shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40"
          >
            Browse Resources
          </Link>
          {user ? (
            <Link
              href="/submit"
              className="border border-white/10 text-gray-300 px-6 py-3 rounded-xl hover:bg-white/5 hover:border-white/20 font-medium transition-all"
            >
              Share a Resource
            </Link>
          ) : (
            <Link
              href="/signup"
              className="border border-white/10 text-gray-300 px-6 py-3 rounded-xl hover:bg-white/5 hover:border-white/20 font-medium transition-all"
            >
              Join the Community
            </Link>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Trending */}
          {trending.length > 0 && (
            <section className="mb-12">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Trending</h2>
                <Link
                  href="/browse?sort=trending"
                  className="text-indigo-400 hover:text-indigo-300 text-sm transition-colors"
                >
                  View all →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {trending.map((resource) => (
                  <ResourceCard
                    key={resource.id}
                    resource={resource}
                    onUpvote={(id) => handleUpvote(id, trending, setTrending)}
                    onBookmark={(id) =>
                      handleBookmark(id, trending, setTrending)
                    }
                  />
                ))}
              </div>
            </section>
          )}

          {/* Latest */}
          {latest.length > 0 && (
            <section>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Latest</h2>
                <Link
                  href="/browse"
                  className="text-indigo-400 hover:text-indigo-300 text-sm transition-colors"
                >
                  View all →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {latest.map((resource) => (
                  <ResourceCard
                    key={resource.id}
                    resource={resource}
                    onUpvote={(id) => handleUpvote(id, latest, setLatest)}
                    onBookmark={(id) => handleBookmark(id, latest, setLatest)}
                  />
                ))}
              </div>
            </section>
          )}

          {trending.length === 0 && latest.length === 0 && (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-4 bg-white/5 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <p className="text-gray-500 text-lg mb-4">
                No resources yet. Be the first to share!
              </p>
              <Link
                href="/submit"
                className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-500/25"
              >
                Submit a Resource
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
