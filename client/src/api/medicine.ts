import { apiClient } from "../apiClient";

export interface Medicine {
  _id: string;
  name: string;
  batchNumber: string;
  category: string;
  expiryDate: string;
  quantity: number;
  price: number;
  supplier?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NewMedicine {
  name: string;
  batchNumber: string;
  category: string;
  expiryDate: string;
  quantity: number;
  price: number;
  supplier?: string;
}

import { useAuthFetch } from "../hooks/useAuthFetch";

export const useMedicineApi = () => {
  const authFetch = useAuthFetch();
  const baseUrl = "/medicines";

  const getAllMedicines = async () => {
    const res = await authFetch(baseUrl);
    if (!res.ok) throw new Error("Failed to fetch medicines");
    return res.json();
  };

  const createMedicine = async (data: NewMedicine) => {
    const res = await authFetch(baseUrl, {
      method: "POST",
      body: JSON.stringify(data),
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) throw new Error("Failed to create medicine");
    return res.json();
  };

  const updateMedicine = async (id: string, data: Partial<NewMedicine>) => {
    const res = await authFetch(`${baseUrl}/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) throw new Error("Failed to update medicine");
    return res.json();
  };

  const deleteMedicine = async (id: string) => {
    const res = await authFetch(`${baseUrl}/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete medicine");
  };

  return {
    getAllMedicines,
    createMedicine,
    updateMedicine,
    deleteMedicine,
  };
};
