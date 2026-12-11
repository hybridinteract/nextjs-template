import { apiClient } from "@/lib/api-client";
import { AppError } from "@/types";
import { transformUser, toBackendProfile } from "./transformers";
import type { BackendUser, AuthUser, LoginFormValues, UpdateProfileValues } from "./types";

export async function login(values: LoginFormValues): Promise<void> {
  await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(values),
  }).then(async (res) => {
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message ?? "Login failed");
    }
  });
}

export async function fetchMe(): Promise<AuthUser> {
  const data = await fetch("/api/auth/me", { credentials: "include" }).then(
    async (res) => {
      if (!res.ok) {
        // The status matters to the dashboard: 401 or 403 means nobody is
        // signed in, anything else (503) means the server is having trouble.
        const body = (await res.json().catch(() => ({}))) as { detail?: unknown };
        const message = typeof body.detail === "string" ? body.detail : "Failed to fetch user";
        throw new AppError(message, res.status);
      }
      return res.json() as Promise<BackendUser>;
    },
  );
  return transformUser(data);
}

export async function logout(): Promise<void> {
  await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
}

export async function updateProfile(values: UpdateProfileValues): Promise<AuthUser> {
  const payload = toBackendProfile(values);
  const data = await apiClient.put<BackendUser>("/api/v1/auth/me", payload);
  return transformUser(data);
}
