import { useSession } from "../SessionContext";

export const useAuthFetch = () => {
  const { session } = useSession();
  const baseUrl = import.meta.env.VITE_API_BASE_URL;

  return async (input: RequestInfo, init: RequestInit = {}) => {
    const token = session?.token;
    const fullUrl =
      typeof input === "string" && input.startsWith("/")
        ? baseUrl + input
        : input;

    const headers = new Headers(init.headers || {});
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    return fetch(fullUrl, {
      ...init,
      headers,
    });
  };
};
