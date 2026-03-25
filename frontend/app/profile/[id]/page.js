"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getUserProfile } from "@/lib/api";

export default function ProfilePage() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await getUserProfile(id);
        setProfile(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return <p className="text-center text-gray-500 py-12">User not found.</p>;
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* User info */}
      <div className="bg-[#16161f] rounded-xl border border-white/10 p-6 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-indigo-500/20 border border-indigo-500/30 rounded-full flex items-center justify-center text-2xl font-bold text-indigo-400">
            {profile.user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">
              {profile.user.name}
            </h1>
            <p className="text-gray-500">
              Joined {new Date(profile.user.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="flex gap-8 mt-6 pt-6 border-t border-white/10">
          <div>
            <span className="text-2xl font-bold text-white">
              {profile.resource_count}
            </span>
            <span className="text-gray-500 ml-2">Resources</span>
          </div>
          <div>
            <span className="text-2xl font-bold text-white">
              {profile.total_upvotes}
            </span>
            <span className="text-gray-500 ml-2">Upvotes received</span>
          </div>
        </div>
      </div>

      {/* User's resources */}
      <h2 className="text-xl font-bold text-white mb-4">
        Shared Resources
      </h2>
      {profile.resources.length === 0 ? (
        <p className="text-gray-500">No resources shared yet.</p>
      ) : (
        <div className="space-y-3">
          {profile.resources.map((resource) => (
            <Link
              key={resource.id}
              href={`/resource/${resource.id}`}
              className="block bg-[#16161f] rounded-xl border border-white/10 p-4 hover:border-indigo-500/50 transition-all"
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-gray-200">
                    {resource.title}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {resource.type} - {resource.category}
                  </p>
                </div>
                <span className="text-sm text-gray-500">
                  {resource.upvote_count} upvotes
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
