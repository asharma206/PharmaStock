import * as React from "react";
import { useParams } from "react-router";
import { Crud } from "@toolpad/core/Crud";
import { useAlertDataSource, alertCache } from "../data/alert";
import { Alert } from "../data/alert";

export default function AlertsCrudPage() {
  const { alertId } = useParams();
  const dataSource = useAlertDataSource();
  
  return (
    <Crud<Alert>
      dataSource={dataSource}
      dataSourceCache={alertCache}  
      rootPath="/alerts"
      initialPageSize={25}
      pageTitles={{
        show: `Alert ${alertId}`,
        create: "New Alert",
        edit: `Edit Alert ${alertId}`,
      }}
    />
  );
}
