
import { jwtDecode } from "jwt-decode";

export const AUTH_EVENT = "auth-change";

let logoutInProgress = false;

export type AuthTokenPayload = {
  id?: string;
  email?: string;
  role?: string;
  iat?: number;
  exp?: number;
};

export const TOKEN_NAME =
  (process.env.NEXT_PUBLIC_TOKEN_NAME as string) || "accessToken";

// Verify JWT token
export const tokenVarified = (
  tokenKey: string = TOKEN_NAME
): AuthTokenPayload | null => {
  if (typeof window === "undefined") return null;

  try {
    const token = localStorage.getItem(tokenKey);

    if (!token) return null;

    const decoded = jwtDecode<AuthTokenPayload>(token);

    const currentTime = Math.floor(Date.now() / 1000);

    if (
      typeof decoded.exp !== "number" ||
      decoded.exp <= currentTime
    ) {
      localStorage.removeItem(tokenKey);
      return null;
    }

    return decoded;
  } catch (error) {
    console.error("Token verification failed:", error);

    try {
      localStorage.removeItem(tokenKey);
    } catch {
      // Ignore storage errors
    }

    return null;
  }
};

// Check valid token
export const hasValidAccessToken = (): boolean => {
  return Boolean(tokenVarified(TOKEN_NAME));
};

// Save token
export const tokenRecorded = (
  token: string,
  tokenName: string = TOKEN_NAME
): boolean => {
  if (typeof window === "undefined") return false;

  try {
    if (!token || !tokenName) {
      return false;
    }

    // Verify token before saving
    const decoded = jwtDecode<AuthTokenPayload>(token);

    if (
      typeof decoded.exp !== "number" ||
      decoded.exp <= Date.now() / 1000
    ) {
      return false;
    }

    localStorage.setItem(tokenName, token);
    logoutInProgress = false;

    window.dispatchEvent(new Event(AUTH_EVENT));

    return true;
  } catch (error) {
    console.error("Failed to store token:", error);
    return false;
  }
};

export const beginLogout = () => {
  logoutInProgress = true;
};

export const isLogoutInProgress = () => logoutInProgress;

export const invalidateServerSession = async (
  token: string | null,
): Promise<void> => {
  if (typeof window === "undefined") return;

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    console.error("Server session invalidation skipped: API URL is not configured.");
    return;
  }

  try {
    const response = await fetch(`${apiUrl.replace(/\/+$/, "")}/auth/logout`, {
      method: "POST",
      credentials: "include",
      keepalive: true,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    if (!response.ok) {
      console.error(
        "Server session invalidation failed:",
        response.status,
        response.statusText,
      );
    }
  } catch (error) {
    console.error("Server session invalidation failed:", error);
  }
};

// Remove token
export const deleteToken = (
  tokenName: string = TOKEN_NAME
): boolean => {
  if (typeof window === "undefined") return false;

  try {
    localStorage.removeItem(tokenName);

    window.dispatchEvent(new Event(AUTH_EVENT));

    return true;
  } catch (error) {
    console.error("Failed to delete token:", error);
    return false;
  }
};

// Get token
export const getToken = (
  tokenName: string = TOKEN_NAME
): string | null => {
  if (typeof window === "undefined") return null;

  try {
    return localStorage.getItem(tokenName);
  } catch (error) {
    console.error("Failed to get token:", error);
    return null;
  }
};