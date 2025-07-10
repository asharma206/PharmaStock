import { useAuthFetch } from "../hooks/useAuthFetch";

export const useSalesApi = () => {
    const authFetch = useAuthFetch();
    const baseUrl = "/sales";
  
    const getAllSales = async () => {
      const res = await authFetch(baseUrl);
      if (!res.ok) throw new Error("Failed to fetch sales");
      return res.json();
    };

return {getAllSales};
}