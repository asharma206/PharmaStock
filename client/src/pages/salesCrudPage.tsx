import * as React from "react";
import { useParams } from "react-router";
import { Crud } from "@toolpad/core/Crud";
import { useSalesDataSource, salesCache } from "../data/sales";
import { Sale } from "../data/sales";

export default function SalesCrudPage() {
  const { saleId } = useParams();
  const dataSource = useSalesDataSource();

  return (
    <Crud<Sale>
      dataSource={dataSource}
      dataSourceCache={salesCache}
      rootPath="/sales"
      initialPageSize={25}
      pageTitles={{
        show: "Sale Record",
        create: "New Sale",
        edit: "Edit Sale",
      }}
    />
  );
}
