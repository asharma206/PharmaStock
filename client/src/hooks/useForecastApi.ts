import { useAuthFetch } from "../hooks/useAuthFetch";

export const useForecastApi = () => {
  const authFetch = useAuthFetch();

  const getForecastSummary = async () => {
    const res = await authFetch(`${import.meta.env.VITE_API_BASE_URL}/forecast/summary`);
    if (!res.ok) throw new Error("Failed to load forecast summary");
    return res.json();
  };

  return { getForecastSummary };
};