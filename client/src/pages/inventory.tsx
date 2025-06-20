import * as React from "react";
import { useParams } from "react-router";
import { Crud } from "@toolpad/core/Crud";
import { useMedicineDataSource, medicineCache } from "../data/medicine";
import { Medicine } from "../data/medicine";

export default function InventoryCrudPage() {
  const { inventoryId } = useParams();
  const dataSource = useMedicineDataSource();

  return (
    <Crud<Medicine>
      dataSource={dataSource}
      dataSourceCache={medicineCache}
      rootPath="/inventory"
      initialPageSize={25}
      pageTitles={{
        show: `Inventory ${inventoryId}`,
        create: "New Medicine",
        edit: `Edit Medicine ${inventoryId}`,
      }}
    />
  );
}
