"use client";

import { useState, useEffect } from "react";
import { getComments, createComment, deleteComment } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function CommentSection({ resourceId }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadComments();
  }, [resourceId]);

  async function loadComments() {
    try {
      const data = await getComments(resourceId);
      setComments(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      const comment = await createComment(resourceId, text);
      setComments([comment, ...comments]);
      setText("");
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDelete(commentId) {
    try {
      await deleteComment(commentId);
      setComments(comments.filter((c) => c.id !== commentId));
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading) return <p className="text-gray-500">Loading comments...</p>;

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">
        Comments ({comments.length})
      </h3>

      {user && (
        <form onSubmit={handleSubmit} className="mb-6">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a comment..."
            rows={3}
            className="w-full border border-gray-200 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          />
          <button
            type="submit"
            className="mt-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
          >
            Post Comment
          </button>
        </form>
      )}

      {comments.length === 0 ? (
        <p className="text-gray-500">No comments yet. Be the first!</p>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-medium text-gray-900">
                    {comment.user_name}
                  </span>
                  <span className="text-gray-400 text-sm ml-2">
                    {new Date(comment.created_at).toLocaleDateString()}
                  </span>
                </div>
                {user && user.id === comment.user_id && (
                  <button
                    onClick={() => handleDelete(comment.id)}
                    className="text-red-500 text-sm hover:text-red-700"
                  >
                    Delete
                  </button>
                )}
              </div>
              <p className="text-gray-700 mt-1">{comment.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
