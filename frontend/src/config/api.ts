/**
 * Single source of truth for the API base URL.
 * Import this instead of defining API_BASE locally.
 */
export const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:3001";
