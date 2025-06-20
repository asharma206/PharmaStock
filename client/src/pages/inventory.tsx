import * as React from "react";

import { useParams } from "react-router";
import { Crud } from "@toolpad/core/Crud";
import {
  employeesDataSource as inventoryDataSource,
  Employee as Inventory,
  employeesCache as inventoryCache,
} from "../data/inventory";

export default function InventoryCrudPage() {
  const { inventoryId } = useParams();

  return (
    <Crud<Inventory>
      dataSource={inventoryDataSource}
      dataSourceCache={inventoryCache}
      rootPath="/inventory"
      initialPageSize={25}
      defaultValues={{ itemCount: 1 }}
      pageTitles={{
        show: `Inventory ${inventoryId}`,
        create: "New Inventory",
        edit: `Inventory ${inventoryId} - Edit`,
      }}
    />
  );
}
