import * as React from "react";
import { useParams } from "react-router";
import { Crud } from "@toolpad/core/Crud";
import { DataModel, DataSource, DataSourceCache } from "@toolpad/core/Crud";
import { z } from "zod";
import { useAuthFetch } from "../hooks/useAuthFetch";

export interface Sale extends DataModel {
  id: string;
  medicineId: string;
  quantitySold: number;
  saleDate: string;
}

export const useSalesDataSource = (): DataSource<Sale> => {
  const authFetch = useAuthFetch();
  const baseUrl = `${import.meta.env.VITE_API_BASE_URL}/sales`;

  const [medicineOptions, setMedicineOptions] = React.useState<
    { label: string; value: string }[]
  >([]);

  React.useEffect(() => {
    const fetchOptions = async () => {
      const res = await authFetch(
        `${import.meta.env.VITE_API_BASE_URL}/medicines`,
      );
      if (!res.ok) return;
      const meds = await res.json();
      setMedicineOptions(
        meds.map((m: any) => ({ label: m.name, value: m._id })),
      );
    };
    fetchOptions();
  }, []);

  return {
    fields: [
      {
        field: "medicineId",
        headerName: "Medicine",
        type: "singleSelect",
        valueOptions: medicineOptions,
        flex: 2,
      },
      { field: "quantitySold", headerName: "Qty", type: "number", flex: 1, headerAlign: "left", align: "left" },
      {
        field: "saleDate",
        headerName: "Date",
        type: "date",
        valueGetter: (value) => value && new Date(value),
        flex: 1,
        headerAlign: "left",
        align: "left",
      },
    ],

    getMany: async ({ paginationModel, filterModel, sortModel }) => {
      const res = await authFetch(baseUrl);
      if (!res.ok) throw new Error("Failed to fetch sales");
      const rawItems = await res.json();

      let items = rawItems.map((item: any) => ({
        id: item._id,
        medicineId: item.medicineId?._id || item.medicineId,
        medicineLabel: item.medicineId?.name || "Unknown",
        quantitySold: item.quantitySold,
        saleDate: item.saleDate,
      }));

      if (filterModel?.items?.length) {
        filterModel.items.forEach(({ field, value, operator }) => {
          if (!field || value == null) return;

          items = items.filter((item) => {
            const itemValue = item[field];
            switch (operator) {
              case "contains":
                return String(itemValue)
                  .toLowerCase()
                  .includes(String(value).toLowerCase());
              case "equals":
                return itemValue === value;
              case "startsWith":
                return String(itemValue)
                  .toLowerCase()
                  .startsWith(String(value).toLowerCase());
              case "endsWith":
                return String(itemValue)
                  .toLowerCase()
                  .endsWith(String(value).toLowerCase());
              case ">":
                return Number(itemValue) > Number(value);
              case "<":
                return Number(itemValue) < Number(value);
              default:
                return true;
            }
          });
        });
      }

      if (sortModel?.length) {
        const { field, sort } = sortModel[0];
        items.sort((a, b) => {
          if (a[field] < b[field]) return sort === "asc" ? -1 : 1;
          if (a[field] > b[field]) return sort === "asc" ? 1 : -1;
          return 0;
        });
      }

      const page = paginationModel?.page ?? 0;
      const pageSize = paginationModel?.pageSize ?? 25;
      const start = page * pageSize;
      const end = start + pageSize;

      return {
        items: items.slice(start, end),
        itemCount: items.length,
      };
    },

    getOne: async (id) => {
      const res = await authFetch(`${baseUrl}/${id}`);
      if (!res.ok) throw new Error("Failed to fetch sale");
      const item = await res.json();
      return {
        id: item._id,
        medicineId: item.medicineId?._id || item.medicineId,
        medicineLabel: item.medicineId?.name || "Unknown",
        quantitySold: item.quantitySold,
        saleDate: item.saleDate,
      };
    },

    createOne: async (data) => {
      const res = await authFetch(baseUrl, {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error("Failed to create sale");
      const item = await res.json();
      return {
        id: item._id,
        medicine: item.medicineId?.name || "Unknown",
        quantitySold: item.quantitySold,
        saleDate: item.saleDate,
      };
    },

    updateOne: async (id, data) => {
      const res = await authFetch(`${baseUrl}/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error("Failed to update sale");
      const item = await res.json();
      return {
        id: item._id,
        medicine: item.medicineId?.name || "Unknown",
        quantitySold: item.quantitySold,
        saleDate: item.saleDate,
      };
    },

    deleteOne: async (id) => {
      const res = await authFetch(`${baseUrl}/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete sale");
    },

    validate: z.object({
      medicine: z.string().nonempty("Medicine name required"),
      quantitySold: z.number().min(1),
      saleDate: z.string().nonempty("Sale date required"),
    })["~standard"].validate,
  };
};

export const salesCache = new DataSourceCache();
