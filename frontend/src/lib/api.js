import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
  timeout: 20000,
});

/** Extracts a human readable message from an axios error. */
export function getErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  if (axios.isCancel(err)) return "";
  if (err?.code === "ECONNABORTED") return "The request timed out. Check your connection.";
  if (!err?.response) return "Can't reach the server. Check your connection and try again.";
  return err.response.data?.message || fallback;
}

export function getFieldErrors(err) {
  return err?.response?.data?.errors || {};
}

export const authApi = {
  me: () => api.get("/auth/me"),
  loginUser: (body) => api.post("/auth/user/login", body),
  registerUser: (body) => api.post("/auth/user/register", body),
  loginPartner: (body) => api.post("/auth/food-partner/login", body),
  registerPartner: (body) => api.post("/auth/food-partner/register", body),
  logout: () => api.post("/auth/logout"),
};

export const foodApi = {
  list: (params, config) => api.get("/food", { params, ...config }),
  categories: () => api.get("/food/categories"),
  get: (id) => api.get(`/food/${id}`),
  create: (formData, onUploadProgress) =>
    api.post("/food", formData, { onUploadProgress, timeout: 0 }),
  update: (id, body) => api.patch(`/food/${id}`, body),
  remove: (id) => api.delete(`/food/${id}`),
  like: (foodId) => api.post("/food/like", { foodId }),
  save: (foodId) => api.post("/food/save", { foodId }),
  saved: () => api.get("/food/save"),
  view: (id) => api.post(`/food/${id}/view`),
  comments: (id, params) => api.get(`/food/${id}/comments`, { params }),
  addComment: (id, text) => api.post(`/food/${id}/comments`, { text }),
  deleteComment: (commentId) => api.delete(`/food/comments/${commentId}`),
};

export const partnerApi = {
  get: (id) => api.get(`/food-partner/${id}`),
  me: () => api.get("/food-partner/me"),
  updateMe: (body) => api.patch("/food-partner/me", body),
};

export default api;
