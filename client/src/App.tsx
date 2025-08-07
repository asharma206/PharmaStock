import * as React from "react";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PersonIcon from "@mui/icons-material/Person";
import { Outlet } from "react-router";
import { ReactRouterAppProvider } from "@toolpad/core/react-router";
import type { Navigation, Authentication } from "@toolpad/core/AppProvider";
import { firebaseSignOut, onAuthStateChanged } from "./firebase/auth";
import SessionContext, { type Session } from "./SessionContext";
import NotificationsIcon from "@mui/icons-material/Notifications";
import { useUserApi } from "./api/user";
import { apiClient } from "./apiClient";
import ProtectedLayout from "./layouts/protectedLayout";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import TimelineIcon from '@mui/icons-material/Timeline';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
  },
});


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

const NAVIGATION: Navigation = [
  {
    kind: "header",
    title: "Main items",
  },
  {
    title: "Dashboard",
    icon: <DashboardIcon />,
  },
  {
    segment: "inventory",
    title: "Inventory",
    icon: <PersonIcon />,
    pattern: "inventory{/:inventoryId}*",
  },
  {
    segment: "alerts",
    title: "Alerts",
    icon: <NotificationsIcon />,
    pattern: "alerts{/:alertId}*",
  },
  {
    segment: "sales",
    title: "Sales",
    icon: <ShoppingCartIcon />, // or any icon you prefer
    pattern: "sales",
  },
  {
    segment: "forecasts",
    title: "Forecasts",
    icon: <TimelineIcon />,
    pattern: "forecasts{/:medicineId}*",
  },
  {
    segment: "userProfile",
    title: "User Profile",
    icon: <PersonIcon />,
    pattern: "userProfile{/:userProfileId}*",
  },
  {
    segment: "users",
    title: "User Management",
    icon: <PersonIcon />,
    pattern: "users",
  },
];

const BRANDING = {
  title: "PharmaStock",
  logo: <img src="/pharmastock.png" alt="PharmaStock" />,
};

const AUTHENTICATION: Authentication = {
  signIn: () => {},
  signOut: firebaseSignOut,
};

export default function App() {
  const [session, setSession] = React.useState<Session | null>(null);
  const [loading, setLoading] = React.useState(true);
  const { syncUser } = useUserApi();

  const sessionContextValue = React.useMemo(
    () => ({
      session,
      setSession,
      loading,
    }),
    [session, loading],
  );

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(async (user) => {
      if (user) {
        const token = await user.getIdToken();

        try {
          await syncUser(token);
          const res = await apiClient("/auth/me", { method: "GET" }, token);

          if (!res.ok) {
            const error = await res.text();
            throw new Error(`Failed to get user profile: ${error}`);
          }

          const userProfile = await res.json();

          setSession({
            user: {
              name: userProfile.name || "",
              email: userProfile.email || "",
              image: user.photoURL || "",
              role: userProfile.role || "",
            },
            token,
          });
        } catch (err) {
          console.error("User sync failed:", err);
        }
      } else {
        setSession(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <ReactRouterAppProvider
      navigation={NAVIGATION}
      branding={BRANDING}
      session={session}
      authentication={AUTHENTICATION}
      // theme={{ light: theme, dark: darkTheme }}
    >
      <SessionContext.Provider value={sessionContextValue}>
        <ProtectedLayout>
          <Outlet />
        </ProtectedLayout>
      </SessionContext.Provider>
    </ReactRouterAppProvider>
  );
}
