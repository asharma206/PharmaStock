import * as React from "react";
import * as ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import App from "./App";
import Layout from "./layouts/dashboard";
import DashboardPage from "./pages";
import InventoryCrudPage from "./pages/inventory";
import SignInPage from "./pages/signin";
import AlertsCrudPage from "./pages/alerts";
import UserProfilePage from "./pages/userProfile";
import SignUpPage from "./pages/signup";
import PendingPage from "./pages/pending";
import UserManagementPage from "./pages/userManagement";

const router = createBrowserRouter([
  {
    Component: App,
    children: [
      {
        path: "/",
        Component: Layout,
        children: [
          {
            path: "",
            Component: DashboardPage,
          },
          {
            path: "inventory/:inventoryId?/*",
            Component: InventoryCrudPage,
          },
          {
            path: "alerts/:alertId?/*",
            Component: AlertsCrudPage,
          },
          {
            path: "userProfile/:userProfileId?/*",
            Component: UserProfilePage,
          },
          {
            path: "users/:userId?/*",
            Component: UserManagementPage,
          },
        ],
      },
      {
        path: "/sign-in",
        Component: SignInPage,
      },
      {
        path: "/sign-up",
        Component: SignUpPage,
      },
      {
        path: "/account-pending",
        Component: PendingPage,
      },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);
