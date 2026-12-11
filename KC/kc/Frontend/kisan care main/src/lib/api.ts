/**
 * Kisan Care — API client
 * Centralized fetch helper with JWT auth and user session helpers.
 */

import { hydrateSettingsFromUser, type AuthUser } from "./settings";

// A blank base uses same-origin /api routes in production. Set VITE_API_BASE
// only when the API is hosted on a separate origin.
const API_BASE = (import.meta.env["VITE_API_BASE"] || "").replace(/\/+$/, "");

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem("kc-token");
  } catch {
    return null;
  }
}

async function request(path: string, opts: RequestInit = {}): Promise<Response> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(opts.headers as Record<string, string>),
  };
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    ...opts,
    headers,
  });

  if (res.status === 401 && typeof window !== "undefined") {
    const isAuthEndpoint =
      path.startsWith("/api/auth/login") || path.startsWith("/api/auth/register");
    if (!isAuthEndpoint && token) {
      clearUser();
    }
  }
  return res;
}

export async function get(path: string, opts?: RequestInit): Promise<Response> {
  return request(path, { ...opts, method: "GET" });
}

export async function post(path: string, body: unknown, opts?: RequestInit): Promise<Response> {
  return request(path, {
    ...opts,
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function put(path: string, body: unknown, opts?: RequestInit): Promise<Response> {
  return request(path, {
    ...opts,
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export async function patch(path: string, body: unknown, opts?: RequestInit): Promise<Response> {
  return request(path, {
    ...opts,
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function del(path: string, opts?: RequestInit): Promise<Response> {
  return request(path, { ...opts, method: "DELETE" });
}

/* ── Auth helpers ── */
export function getUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem("kc-user");
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function setUser(user: AuthUser, token?: string): void {
  if (typeof window === "undefined") return;
  try {
    if (token) window.localStorage.setItem("kc-token", token);
    window.localStorage.setItem("kc-user", JSON.stringify(user));
    hydrateSettingsFromUser(user);
  } catch {
    /* storage unavailable */
  }
}

export function clearUser(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem("kc-token");
    window.localStorage.removeItem("kc-user");
    window.dispatchEvent(new Event("kc-auth-changed"));
  } catch {
    /* storage unavailable */
  }
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  if (!getToken()) return null;
  try {
    const res = await get("/api/auth/me");
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.user) {
      setUser(data.user);
      return data.user;
    }
    return null;
  } catch {
    return getUser();
  }
}

/* ── New auth endpoints ── */
export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<Response> {
  return post("/api/auth/change-password", { currentPassword, newPassword });
}

export async function logout(): Promise<Response> {
  return post("/api/auth/logout", {});
}

/* ── Community ── */
export async function createCommunityPost(content: string, tags?: string[]): Promise<Response> {
  return post("/api/community/posts", { content, tags });
}

export async function likeCommunityPost(postId: string): Promise<Response> {
  return post(`/api/community/posts/${postId}/like`, {});
}

export async function getCommunityPostComments(postId: string): Promise<Response> {
  return get(`/api/community/posts/${postId}/comments`);
}

export async function addCommunityComment(postId: string, content: string): Promise<Response> {
  return post(`/api/community/posts/${postId}/comments`, { content });
}

export async function deleteCommunityPost(postId: string): Promise<Response> {
  return del(`/api/community/posts/${postId}`);
}

/* ── Soil ── */
export async function createSoilReport(data: {
  plotName?: string;
  ph: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  moisture?: number;
  reportDate?: string;
}): Promise<Response> {
  return post("/api/soil/reports", data);
}

export async function createSoilBooking(data: {
  farmerName: string;
  phone: string;
  village: string;
  preferredDate?: string;
  labType?: string;
  notes?: string;
}): Promise<Response> {
  return post("/api/soil/bookings", data);
}

/* ── Expenses ── */
export async function createExpense(data: {
  cropId?: string;
  cropName?: string;
  category?: string;
  itemName: string;
  quantity?: string;
  amount: number;
  vendor?: string;
  expenseDate?: string;
  notes?: string;
}): Promise<Response> {
  return post("/api/expenses", data);
}

/* ── Tasks ── */
export async function createTask(data: {
  cropId?: string;
  cropName?: string;
  title: string;
  taskType?: string;
  dueDate?: string;
  priority?: string;
  repeatFreq?: string;
}): Promise<Response> {
  return post("/api/tasks", data);
}

export { API_BASE };
