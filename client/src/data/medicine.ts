"use client";
import { DataModel, DataSource, DataSourceCache } from "@toolpad/core/Crud";
import { z } from "zod";
import { useAuthFetch } from "../hooks/useAuthFetch";

export interface Medicine extends DataModel {
  id: string; // must be string for Toolpad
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

export const useMedicineDataSource = (): DataSource<Medicine> => {
  const authFetch = useAuthFetch();
  const baseUrl = `${import.meta.env.VITE_API_BASE_URL}/medicines`;

  return {
    fields: [
        { field: "name", headerName: "Name", width: 150 },
        { field: "batchNumber", headerName: "Batch", width: 120 },
        { field: "category", headerName: "Category", width: 120 },
        {
          field: "expiryDate",
          headerName: "Expiry Date",
          type: "date",
          valueGetter: (value) => value && new Date(value),
        },
        { field: "quantity", headerName: "Qty", type: "number", width: 80 },
        { field: "price", headerName: "Price", type: "number", width: 100 },
        { field: "supplier", headerName: "Supplier", width: 160 },
    ],

    getMany: async () => {
      const res = await authFetch(baseUrl);
      if (!res.ok) throw new Error("Failed to fetch medicines");
      const items = await res.json();
      return {
        items: items.map((item: any) => ({
          ...item,
          id: item._id,
        })),
        itemCount: items.length,
      };
    },

    getOne: async (id) => {
      const res = await authFetch(`${baseUrl}/${id}`);
      if (!res.ok) throw new Error("Failed to get medicine");
      const item = await res.json();
      return { ...item, id: item._id };
    },

    createOne: async (data) => {
      const res = await authFetch(baseUrl, {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error("Failed to create");
      const item = await res.json();
      return { ...item, id: item._id };
    },

    updateOne: async (id, data) => {
      const res = await authFetch(`${baseUrl}/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error("Failed to update");
      const item = await res.json();
      return { ...item, id: item._id };
    },

    deleteOne: async (id) => {
      const res = await authFetch(`${baseUrl}/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
    },

    validate: z.object({
      name: z.string().nonempty("Name is required"),
      batchNumber: z.string().nonempty("Batch number required"),
      category: z.string().nonempty("Category required"),
      expiryDate: z.string().nonempty("Expiry required"),
      quantity: z.number().min(1),
      price: z.number().min(0),
    })["~standard"].validate,
  };
};

export const medicineCache = new DataSourceCache();
