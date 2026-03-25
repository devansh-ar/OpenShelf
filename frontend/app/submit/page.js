"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createResource, getResource, updateResource } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { RESOURCE_TYPES, CATEGORIES } from "@/lib/constants";

export default function SubmitPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const { user, loading: authLoading } = useAuth();

  const [form, setForm] = useState({
    title: "",
    url: "",
    description: "",
    type: "",
    category: "",
    tags: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (editId) {
      getResource(editId).then((data) => {
        setForm({
          title: data.title,
          url: data.url,
          description: data.description,
          type: data.type,
          category: data.category,
          tags: data.tags ? data.tags.join(", ") : "",
        });
      });
    }
  }, [editId]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const tags = form.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      const payload = { ...form, tags };

      if (editId) {
        await updateResource(editId, payload);
        router.push(`/resource/${editId}`);
      } else {
        const data = await createResource(payload);
        router.push(`/resource/${data.id}`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (authLoading) return null;
  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-6">
        {editId ? "Edit Resource" : "Submit a Resource"}
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-[#16161f] rounded-xl border border-white/10 p-6 space-y-5"
      >
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1.5">
            Title *
          </label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all"
            placeholder="e.g. Eloquent JavaScript - Free Book"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1.5">
            URL *
          </label>
          <input
            type="url"
            name="url"
            value={form.url}
            onChange={handleChange}
            required
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all"
            placeholder="https://example.com/resource"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1.5">
            Description
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={4}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 resize-none transition-all"
            placeholder="What is this resource about? Why is it useful?"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">
              Type *
            </label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              required
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all"
            >
              <option value="" className="bg-[#16161f]">Select type</option>
              {RESOURCE_TYPES.map((t) => (
                <option key={t} value={t} className="bg-[#16161f]">
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">
              Category *
            </label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all"
            >
              <option value="" className="bg-[#16161f]">Select category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c} className="bg-[#16161f]">
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1.5">
            Tags (comma separated)
          </label>
          <input
            type="text"
            name="tags"
            value={form.tags}
            onChange={handleChange}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all"
            placeholder="javascript, beginner, free"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 text-white py-3 rounded-xl hover:bg-indigo-500 font-medium disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/25"
        >
          {loading
            ? "Submitting..."
            : editId
            ? "Update Resource"
            : "Submit Resource"}
        </button>
      </form>
    </div>
  );
}
