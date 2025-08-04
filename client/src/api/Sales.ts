import { useAuthFetch } from "../hooks/useAuthFetch";

export const useSalesApi = () => {
  const authFetch = useAuthFetch();
  const baseUrl = "/sales";

  const getAllSales = async () => {
    const res = await authFetch(baseUrl);
    if (!res.ok) throw new Error("Failed to fetch sales");
    return res.json();
  };

  const getMonthlySummary = async () => {
    const res = await authFetch(`${baseUrl}/summary/month`);
    if (!res.ok) throw new Error("Failed to fetch monthly summary");
    return res.json();
  };

  const getLast3MonthsSummary = async ()=> {
    const res = await authFetch(`${baseUrl}/summary/3months`);
    if (!res.ok) throw new Error("Failed to fetch 3 months summary");
    return res.json();
  };

  const getTotalQuantitySold = async (startDate: string, endDate: string) => {
  const res = await authFetch(
    `${baseUrl}/totalQuantitySold?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`
  );
  if (!res.ok) throw new Error("Failed to fetch total quantity sold");
  return res.json();
};

 const getTopSellingMedicines = async (startDate: string, endDate: string) => {
  const res = await authFetch(
    `${baseUrl}/topSelling?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`
  );
  if (!res.ok) throw new Error("Failed to fetch top selling medicines");
  return res.json();
};

const getDailySalesTrend = async (startDate: string, endDate: string) => {
  const res = await authFetch(
    `${baseUrl}/dailySalesTrend?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`
  );
  if (!res.ok) throw new Error("Failed to fetch daily sales trend");
  return res.json();
};

  return {
    getAllSales,
    getMonthlySummary,
    getLast3MonthsSummary,
    getTotalQuantitySold,
    getTopSellingMedicines,
    getDailySalesTrend,
  };

  
};
