"use client";

/**
 * Client-side fetch wrapper with automatic token refresh.
 *
 * - Sends cookies automatically (credentials: "include")
 * - When a 401 "Access Token Expired" response comes back, it calls
 *   POST /api/v1/refresh-tokens ONCE, then re-sends the original request
 * - Infinite-loop guards:
 *   1. The refresh call is shared across concurrent requests (only one
 *      refresh runs at a time)
 *   2. Each original request is retried at most once (retried flag)
 *   3. The refresh endpoint itself is never wrapped in apiFetch
 */

let refreshPromise: Promise<boolean> | null = null;

function refreshTokens(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch("/api/v1/refresh-tokens", {
      method: "POST",
      credentials: "include",
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        // Clear after settling so the *next* 401 can trigger a fresh refresh
        setTimeout(() => {
          refreshPromise = null;
        }, 0);
      });
  }
  return refreshPromise;
}

export async function apiFetch(
  input: string,
  init: RequestInit = {},
  retried = false,
): Promise<Response> {
  const res = await fetch(input, {
    ...init,
    credentials: "include",
  });

  // Only act on a 401, and only if we have not retried this request yet
  if (res.status === 401 && !retried && !input.includes("/refresh-tokens")) {
    let reason = "";
    try {
      const clone = res.clone();
      const data = await clone.json();
      reason = data.message || data.reason || "";
    } catch {
      reason = "";
    }

    // The retry re-sends the same `init`, so the body (FormData/string)
    // travels with it. A ReadableStream body is consumed on first use and
    // must NOT be retried — fall through to the 401 in that case.
    const bodyResubmittable = !(init.body instanceof ReadableStream);

    if (reason.includes("Access Token Expired") && bodyResubmittable) {
      const refreshed = await refreshTokens();
      if (refreshed) {
        // Re-send the original request exactly once
        return apiFetch(input, init, true);
      }
      // Refresh failed → fall through and return the 401 to the caller
    }
  }

  return res;
}
