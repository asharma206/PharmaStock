import { apiClient } from "../apiClient";

/**
 * Syncs a Firebase-authenticated user with the backend database.
 * Returns the synced user object from MongoDB.
 */
export const syncUser = async (token: string) => {
  const res = await apiClient("/auth/sync-user", { method: "POST" }, token);

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to sync user: ${error}`);
  }

  return res.json();
};
