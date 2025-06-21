import { useAuthFetch } from "../hooks/useAuthFetch";

export interface Alert {
  _id: string;
  type: "low_stock" | "near_expiry";
  medicineId: string;
  message: string;
  status: "active" | "acknowledged";
  triggeredAt: string;
  acknowledgedAt?: string;
}

export interface CreateAlert {
  type: "low_stock" | "near_expiry";
  medicineId: string;
  message: string;
}

export const useAlertApi = () => {
  const authFetch = useAuthFetch();
  const baseUrl = "/alerts";

  const getAllAlerts = async (): Promise<Alert[]> => {
    const res = await authFetch(baseUrl);
    if (!res.ok) throw new Error("Failed to fetch alerts");
    return res.json();
  };

  const getAlert = async (id: string): Promise<Alert> => {
    const res = await authFetch(`${baseUrl}/${id}`);
    if (!res.ok) throw new Error("Failed to fetch alert");
    return res.json();
  };

  const createAlert = async (data: CreateAlert): Promise<Alert> => {
    const res = await authFetch(baseUrl, {
      method: "POST",
      body: JSON.stringify(data),
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) throw new Error("Failed to create alert");
    return res.json();
  };

  const updateAlert = async (
    id: string,
    data: Partial<Alert>,
  ): Promise<Alert> => {
    const res = await authFetch(`${baseUrl}/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) throw new Error("Failed to update alert");
    return res.json();
  };

  const deleteAlert = async (id: string): Promise<void> => {
    const res = await authFetch(`${baseUrl}/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete alert");
  };

  const acknowledgeAlert = async (id: string): Promise<Alert> => {
    const res = await authFetch(`${baseUrl}/${id}`, {
      method: "PUT",
    });
    if (!res.ok) throw new Error("Failed to acknowledge alert");
    return res.json();
  };

  const generateAlerts = async (): Promise<void> => {
    const res = await authFetch(`${baseUrl}/generate`, {
      method: "POST",
    });
    console.log("res ##########", res);
    if (!res.ok) throw new Error("Failed to generate alerts");
  };

  return {
    getAllAlerts,
    getAlert,
    createAlert,
    updateAlert,
    deleteAlert,
    acknowledgeAlert,
    generateAlerts,
  };
};
