"use client";
import { DataSource, DataSourceCache, DataModel } from "@toolpad/core/Crud";
import { z } from "zod";
import { useUserApi } from "../api/user";

export interface AppUser extends DataModel {
  id: string;
  name?: string;
  email: string;
  role: "admin" | "pharmacist" | "pending";
  firebaseUid: string;
  createdAt?: string;
}

export const useUserDataSource = (): DataSource<AppUser> => {
  const { getAllUsers, updateUserRole } = useUserApi();

  return {
    fields: [
      { field: "name", headerName: "Name", width: 250 },
      { field: "email", headerName: "Email", width: 300 },
      {
        field: "role",
        headerName: "Role",
        type: "singleSelect",
        valueOptions: ["admin", "pharmacist", "pending"],
        width: 160,
      },
      {
        field: "createdAt",
        headerName: "Created",
        type: "date",
        valueGetter: (v) => new Date(v),
        width: 160,
        editable: false,
      },
    ],

    getMany: async () => {
      const users = await getAllUsers();
      return {
        items: users.map((u) => ({ ...u, id: u._id })),
        itemCount: users.length,
      };
    },

    updateOne: async (id, data) => {
      const updated = await updateUserRole(id.toString(), data);
      return { ...updated, id: updated._id };
    },

    getOne: async (id) => {
      const users = await getAllUsers();
      const user = users.find((u) => u._id === id);
      if (!user) throw new Error("User not found");
      return { ...user, id: user._id };
    },

    validate: z.object({
      role: z.enum(["admin", "pharmacist", "pending"]),
    })["~standard"].validate,
  };
};

export const userCache = new DataSourceCache();
