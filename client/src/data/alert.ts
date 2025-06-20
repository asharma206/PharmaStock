"use client";
import { DataModel, DataSource, DataSourceCache } from "@toolpad/core/Crud";
import { z } from "zod";
import { useAuthFetch } from "../hooks/useAuthFetch";

export interface Alert extends DataModel {
  id: string; // required for Toolpad
  type: "low_stock" | "near_expiry";
  medicineId: string;
  message: string;
  status: "active" | "acknowledged";
  triggeredAt: string;
  acknowledgedAt?: string;
}

export const useAlertDataSource = (): DataSource<Alert> => {
  const authFetch = useAuthFetch();
  const baseUrl = `${import.meta.env.VITE_API_BASE_URL}/alerts`;

  return {
    fields: [
      { field: "type", headerName: "Type", width: 120 },
      { field: "medicineId", headerName: "Medicine ID", width: 180 },
      { field: "message", headerName: "Message", width: 250 },
      { field: "status", headerName: "Status", width: 140 },
      {
        field: "triggeredAt",
        headerName: "Triggered At",
        type: "date",
        valueGetter: (value) => value && new Date(value),
        width: 160,
      },
      {
        field: "acknowledgedAt",
        headerName: "Acknowledged At",
        type: "date",
        valueGetter: (value) => value && new Date(value),
        width: 160,
      },
    ],

    getMany: async () => {
      const res = await authFetch(baseUrl);
      if (!res.ok) throw new Error("Failed to fetch alerts");
      const items = await res.json();
      return {
        items: items.map((item: any) => ({ ...item, id: item._id })),
        itemCount: items.length,
      };
    },

    getOne: async (id) => {
      const res = await authFetch(`${baseUrl}/${id}`);
      if (!res.ok) throw new Error("Failed to fetch alert");
      const item = await res.json();
      return { ...item, id: item._id };
    },

    createOne: async (data) => {
      const res = await authFetch(baseUrl, {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error("Failed to create alert");
      const item = await res.json();
      return { ...item, id: item._id };
    },

    updateOne: async (id, data) => {
      const res = await authFetch(`${baseUrl}/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error("Failed to update alert");
      const item = await res.json();
      return { ...item, id: item._id };
    },

    deleteOne: async (id) => {
      const res = await authFetch(`${baseUrl}/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete alert");
    },

    validate: z.object({
      type: z.enum(["low_stock", "near_expiry"]),
      medicineId: z.string().nonempty("Medicine ID required"),
      message: z.string().nonempty("Message is required"),
      status: z.enum(["active", "acknowledged"]),
      triggeredAt: z.string().nonempty("Trigger time required"),
      acknowledgedAt: z.string().optional(),
    })["~standard"].validate,
  };
};

export const alertCache = new DataSourceCache();
