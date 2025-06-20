import { Button, Box } from "@mui/material";
import { useAlertApi } from "../api/alert";
import { useParams } from "react-router";
import { alertCache, useAlertDataSource } from "../data/alert";
import { Alert } from "../data/alert";
import { Crud } from "@toolpad/core/Crud";
import { DataSourceCache } from "@toolpad/core/Crud";
import { DataSource } from "@toolpad/core/Crud";

export default function AlertsCrudPage() {
  const { alertId } = useParams();
  const dataSource = useAlertDataSource();
  const { generateAlerts } = useAlertApi();

  const handleGenerate = async () => {
    try {
      await generateAlerts();
      alert("Alerts generated successfully!");
    } catch (err) {
      alert("Failed to generate alerts.");
    }
  };

  return (
    <>
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button variant="contained" onClick={handleGenerate}>
          Generate Alerts
        </Button>
      </Box>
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
    </>
  );
}
