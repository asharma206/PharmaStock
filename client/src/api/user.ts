import { apiClient } from "../apiClient";
import { useAuthFetch } from "../hooks/useAuthFetch";

export interface User {
  _id: string;
  firebaseUid: string;
  name?: string;
  email: string;
  role: string;
}

export const useUserApi = () => {
  const authFetch = useAuthFetch();

  const syncUser = async (token: string) => {
    const res = await apiClient("/auth/sync-user", { method: "POST" }, token);

    if (!res.ok) {
      const error = await res.text();
      throw new Error(`Failed to sync user: ${error}`);
    }

    return res.json();
  };

  const getCurrentUser = async (): Promise<User> => {
    const res = await authFetch("/auth/me");

    if (!res.ok) {
      const error = await res.text();
      throw new Error(`Failed to fetch user: ${error}`);
    }

    return res.json();
  };

  const getAllUsers = async () => {
    const res = await authFetch("/users");
    if (!res.ok) throw new Error("Failed to fetch users");
    return res.json();
  };

  const updateUserRole = async (id: string, data) => {
    console.log("updateUserRole", id, data);
    const res = await authFetch(`/users/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update user");
    return res.json();
  };

  return {
    syncUser,
    getCurrentUser,
    getAllUsers,
    updateUserRole,
  };
};
