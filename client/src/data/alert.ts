"use client";
import { DataModel, DataSource, DataSourceCache } from "@toolpad/core/Crud";
import { z } from "zod";

export interface Alert extends DataModel {
  id: number;
  name: string;
}

const INITIAL_ALERTS_STORE: Alert[] = [
  {
    id: 1,
    name: "Low Stock",
  },
  {
    id: 2,
    name: "Low Stock 2",
  },
  {
    id: 3,
    name: "Low Stock 3",
  },
];

const getAlertsStore = (): Alert[] => {
  const value = localStorage.getItem("alerts-store");
  return value ? JSON.parse(value) : INITIAL_ALERTS_STORE;
};

const setAlertsStore = (value: Alert[]) => {
  return localStorage.setItem("alerts-store", JSON.stringify(value));
};

export const alertsDataSource: DataSource<Alert> = {
  fields: [
    { field: "id", headerName: "ID" },
    { field: "name", headerName: "Name", width: 140 },
  ],
  getMany: async ({ paginationModel, filterModel, sortModel }) => {
    const alertsStore = getAlertsStore();

    let filteredAlerts = [...alertsStore];

    // Apply filters (example only)
    if (filterModel?.items?.length) {
      filterModel.items.forEach(({ field, value, operator }) => {
        if (!field || value == null) {
          return;
        }

        filteredAlerts = filteredAlerts.filter((alert) => {
          const alertValue = alert[field];

          switch (operator) {
            case "contains":
              return String(alertValue)
                .toLowerCase()
                .includes(String(value).toLowerCase());
            case "equals":
              return alertValue === value;
            case "startsWith":
              return String(alertValue)
                .toLowerCase()
                .startsWith(String(value).toLowerCase());
            case "endsWith":
              return String(alertValue)
                .toLowerCase()
                .endsWith(String(value).toLowerCase());
            case ">":
              return (alertValue as number) > value;
            case "<":
              return (alertValue as number) < value;
            default:
              return true;
          }
        });
      });
    }

    // Apply sorting
    if (sortModel?.length) {
      filteredAlerts.sort((a, b) => {
        for (const { field, sort } of sortModel) {
          if ((a[field] as number) < (b[field] as number)) {
            return sort === "asc" ? -1 : 1;
          }
          if ((a[field] as number) > (b[field] as number)) {
            return sort === "asc" ? 1 : -1;
          }
        }
        return 0;
      });
    }

    // Apply pagination
    const start = paginationModel.page * paginationModel.pageSize;
    const end = start + paginationModel.pageSize;
    const paginatedAlerts = filteredAlerts.slice(start, end);

    return {
      items: paginatedAlerts,
      itemCount: filteredAlerts.length,
    };
  },
  getOne: async (alertId) => {
    const alertsStore = getAlertsStore();

    const alertToShow = alertsStore.find(
      (alert) => alert.id === Number(alertId),
    );

    if (!alertToShow) {
      throw new Error("Alert not found");
    }
    return alertToShow;
  },
  createOne: async (data) => {
    const alertsStore = getAlertsStore();

    const newAlert = {
      id: alertsStore.reduce((max, alert) => Math.max(max, alert.id), 0) + 1,
      ...data,
    } as Alert;

    setAlertsStore([...alertsStore, newAlert]);

    return newAlert;
  },
  updateOne: async (alertId, data) => {
    const alertsStore = getAlertsStore();

    let updatedAlert: Alert | null = null;

    setAlertsStore(
      alertsStore.map((alert) => {
        if (alert.id === Number(alertId)) {
          updatedAlert = { ...alert, ...data };
          return updatedAlert;
        }
        return alert;
      }),
    );

    if (!updatedAlert) {
      throw new Error("Alert not found");
    }
    return updatedAlert;
  },
  deleteOne: async (alertId) => {
    const alertsStore = getAlertsStore();

    setAlertsStore(alertsStore.filter((alert) => alert.id !== Number(alertId)));
  },
  validate: z.object({
    name: z
      .string({ required_error: "Name is required" })
      .nonempty("Name is required"),
    age: z
      .number({ required_error: "Age is required" })
      .min(18, "Age must be at least 18"),
    joinDate: z
      .string({ required_error: "Join date is required" })
      .nonempty("Join date is required"),
    role: z.enum(["Market", "Finance", "Development"], {
      errorMap: () => ({
        message: 'Role must be "Market", "Finance" or "Development"',
      }),
    }),
  })["~standard"].validate,
};

export const alertsCache = new DataSourceCache();
