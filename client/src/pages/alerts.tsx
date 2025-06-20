import * as React from "react";

import { useParams } from "react-router";
import { Crud } from "@toolpad/core/Crud";
import { alertsDataSource, Alert, alertsCache } from "../data/alert";

export default function AlertsCrudPage() {
  const { alertId } = useParams();

  return (
    <Crud<Alert>
      dataSource={alertsDataSource}
      dataSourceCache={alertsCache}
      rootPath="/alerts"
      initialPageSize={25}
      defaultValues={{ itemCount: 1 }}
      pageTitles={{
        show: `Alert ${alertId}`,
        create: "New Alert",
        edit: `Alert ${alertId} - Edit`,
      }}
    />
  );
}
