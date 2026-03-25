"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { getResources, toggleUpvote, toggleBookmark } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { RESOURCE_TYPES } from "@/lib/constants";
import ResourceCard from "@/components/ResourceCard";
import SearchBar from "@/components/SearchBar";
import CategoryFilter from "@/components/CategoryFilter";
import Pagination from "@/components/Pagination";

export default function BrowsePage() {
  const { user } = useAuth();
  const searchParams = useSearchParams();

  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");

  const loadResources = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, per_page: 12, sort };
      if (search) params.search = search;
      if (category) params.category = category;
      if (type) params.type = type;

      const data = await getResources(params);
      setResources(data.data || []);
      setTotalPages(data.total_pages || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search, category, type, sort]);

  useEffect(() => {
    loadResources();
  }, [loadResources]);

  const handleSearch = useCallback((query) => {
    setSearch(query);
    setPage(1);
  }, []);

  async function handleUpvote(resourceId) {
    if (!user) return alert("Please login to upvote");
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
    if (!user) return alert("Please login to bookmark");
    try {
      const res = await toggleBookmark(resourceId);
      setResources(
        resources.map((r) =>
          r.id === resourceId ? { ...r, is_bookmarked: res.bookmarked } : r
        )
      );
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">
        Browse Resources
      </h1>

      <div className="mb-6">
        <SearchBar onSearch={handleSearch} />
      </div>

      <div className="mb-6">
        <CategoryFilter selected={category} onChange={(c) => { setCategory(c); setPage(1); }} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap gap-2">
          <select
            value={type}
            onChange={(e) => { setType(e.target.value); setPage(1); }}
            className="bg-[#16161f] border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50"
          >
            <option value="">All Types</option>
            {RESOURCE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="bg-[#16161f] border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50"
        >
          <option value="newest">Newest</option>
          <option value="popular">Most Popular</option>
          <option value="trending">Trending</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
        </div>
      ) : resources.length === 0 ? (
        <p className="text-center text-gray-500 py-12">
          No resources found. Try different filters.
        </p>
      ) : (
        <>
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
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
