import * as React from "react";
import { Crud } from "@toolpad/core/Crud";
import { useUserDataSource, userCache } from "../data/user";
import { AppUser } from "../data/user";
import RequireRole from "../guards/userRoleGuard";

export default function UserManagementPage() {
  const dataSource = useUserDataSource();

  return (
    <RequireRole allowedRoles={["admin"]}>
      <Crud<AppUser>
        dataSource={dataSource}
        dataSourceCache={userCache}
        rootPath="/users"
        initialPageSize={25}
        pageTitles={{
          show: "User",
          edit: "Edit User Role",
        }}
      />
    </RequireRole>
  );
}
