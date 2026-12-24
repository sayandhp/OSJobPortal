const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

const STORAGE_KEY = "openhire_tokens";

export function getStoredTokens() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredTokens(tokens) {
  if (tokens) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function extractErrorMessage(data, fallback = "Something went wrong. Please try again.") {
  if (!data) return fallback;
  if (typeof data === "string") return data;
  if (data.detail) return data.detail;
  if (Array.isArray(data.non_field_errors) && data.non_field_errors.length > 0) {
    return data.non_field_errors[0];
  }
  const entries = Object.entries(data);
  if (entries.length > 0) {
    const [field, val] = entries[0];
    const label = field.replace(/_/g, " ");
    const msg = Array.isArray(val) ? val[0] : String(val);
    return `${label.charAt(0).toUpperCase() + label.slice(1)}: ${msg}`;
  }
  return fallback;
}

let refreshPromise = null;

async function refreshAccessToken() {
  const tokens = getStoredTokens();
  if (!tokens?.refresh) return null;

  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE}/auth/token/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh: tokens.refresh }),
    })
      .then(async (res) => {
        if (!res.ok) {
          setStoredTokens(null);
          return null;
        }
        const data = await res.json();
        const nextTokens = {
          access: data.access,
          refresh: data.refresh || tokens.refresh,
        };
        setStoredTokens(nextTokens);
        return nextTokens.access;
      })
      .catch(() => {
        setStoredTokens(null);
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiRequest(endpoint, options = {}) {
  const { method = "GET", body, auth = true, isFormData = false, _retried = false } = options;
  const headers = {};

  if (!isFormData && body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const tokens = getStoredTokens();
    if (tokens?.access) {
      headers.Authorization = `Bearer ${tokens.access}`;
    }
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });

  if (response.status === 401 && auth && !_retried) {
    const newAccess = await refreshAccessToken();
    if (newAccess) {
      return apiRequest(endpoint, { ...options, _retried: true });
    }
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const err = new Error(extractErrorMessage(data, `Request failed (${response.status})`));
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}
