import { useSession } from "../SessionContext";

export const useAuthFetch = () => {
  const { session } = useSession();

  return async (input: RequestInfo, init: RequestInit = {}) => {
    const token = session?.token;

    const headers = new Headers(init.headers || {});
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    return fetch(input, {
      ...init,
      headers,
    });
  };
};
