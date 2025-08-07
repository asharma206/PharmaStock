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
import { ThemeProvider, createTheme } from "@mui/material/styles";
import ForecastPage from "./pages/forecast";
import SalesPage from "./pages/sales";
import SalesCrudPage from "./pages/salesCrudPage";

const theme = createTheme({
  palette: {
    background: {
      default: "#f5f5f5",         // App background
      paper: "#ffffff",           // Cards & panels
    },
    primary: {
      main: "#1976d2",            // Navbar selected item, links
    },
    secondary: {
      main: "#009688",
    },
    text: {
      primary: "#1f1f1f",
      secondary: "#5f5f5f",
    },
  },
  components: {
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: "#0D47A1", // ← sidebar background color
          color: "#ffffff",           // text color in nav
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          "&.Mui-selected": {
            backgroundColor: "#1976d2",
            color: "#fff",
            "&:hover": {
              backgroundColor: "#1565c0",
            },
          },
        },
      },
    },
  },
});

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
          {
            path: "forecasts/:medicineId?/*",
            Component: ForecastPage,
          },
          {
            path: "sales",
            Component: SalesPage,
          },
          {
            path: "sales/:saleId?/*",
            Component: SalesCrudPage,
          }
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
