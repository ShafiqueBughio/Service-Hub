"use client";

import axios from "axios";
import useTokenStore from "@/lib/store/tokenStore";

/** Routes that do NOT require access token (no refresh attempt) */
const PUBLIC_ROUTES = [
  "/user/register",
  "/user/verify_otp",
  "/user/resend_otp",
  "/user/login",
  "/user/social_login",
  "/user/forget_password",
  "/user/verify_forget_password_otp",
  "/user/reset_password",
];

let refreshPromise = null;

const isPublicRoute = (url = "") =>
  PUBLIC_ROUTES.some((route) => url.includes(route));

const requiresAccessToken = (url = "") => !isPublicRoute(url);

/** Redirect to login and clear all session state */
const forceLogout = () => {
  useTokenStore.getState().clearAccessToken();
  if (typeof window !== "undefined") {
    window.location.replace("/login");
  }
};

/**
 * Refresh access token using httpOnly refresh_token cookie.
 * Returns new token or null if unauthorized.
 */
export const refreshAccessToken = async () => {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const { data: res } = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/user/refresh_token`,
        {},
        { withCredentials: true }
      );

      const accessToken = res?.data?.access_token ?? null;

      if (accessToken) {
        useTokenStore.getState().setAccessToken(accessToken);
        return accessToken;
      }

      // Refresh endpoint returned success=false — session fully expired
      forceLogout();
      return null;
    } catch {
      // Network error or 401/403 from refresh endpoint — session fully expired
      forceLogout();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// ── Request interceptor: attach token ────────────────────────────────────────
api.interceptors.request.use(
  async (config) => {
    const url = config.url ?? "";

    if (!requiresAccessToken(url)) {
      return config;
    }

    let token = useTokenStore.getState().accessToken;

    if (!token) {
      token = await refreshAccessToken();
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: handle 401 (expired / invalid token) ───────────────
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    // Only attempt refresh on 401, skip public routes, and avoid infinite loops
    if (
      status === 401 &&
      !originalRequest._retried &&
      requiresAccessToken(originalRequest.url ?? "")
    ) {
      originalRequest._retried = true;

      const newToken = await refreshAccessToken();

      if (newToken) {
        // Retry the original request with the fresh token
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      }

      // refreshAccessToken already called forceLogout — just reject
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

export default api;
