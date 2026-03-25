const API_URL = process.env.NEXT_PUBLIC_API_URL;

function getToken() {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token");
  }
  return null;
}

async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Something went wrong");
  }

  return data;
}

// Auth
export function signup(name, email, password) {
  return request("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export function login(email, password) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function getMe() {
  return request("/auth/me");
}

// Resources
export function getResources(params = {}) {
  const query = new URLSearchParams(params).toString();
  return request(`/resources?${query}`);
}

export function getResource(id) {
  return request(`/resources/${id}`);
}

export function createResource(data) {
  return request("/resources", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateResource(id, data) {
  return request(`/resources/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteResource(id) {
  return request(`/resources/${id}`, { method: "DELETE" });
}

// Upvotes
export function toggleUpvote(resourceId) {
  return request(`/resources/${resourceId}/upvote`, { method: "POST" });
}

// Comments
export function getComments(resourceId) {
  return request(`/resources/${resourceId}/comments`);
}

export function createComment(resourceId, text) {
  return request(`/resources/${resourceId}/comments`, {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}

export function deleteComment(commentId) {
  return request(`/comments/${commentId}`, { method: "DELETE" });
}

// Bookmarks
export function getBookmarks() {
  return request("/bookmarks");
}

export function toggleBookmark(resourceId) {
  return request(`/resources/${resourceId}/bookmark`, { method: "POST" });
}

// Users
export function getUserProfile(id) {
  return request(`/users/${id}`);
}
