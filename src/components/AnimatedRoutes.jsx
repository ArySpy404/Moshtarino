import { AnimatePresence } from "framer-motion";
import { Route, Routes, useLocation } from "react-router-dom";
import Landing from "./Landing/Landing";
import Auth from "./Auth/Auth";
import PageTransition from "./PageTransition";
import DashBoard from "./Dashboard/Dashboard";
import Customers from "./Dashboard/Customers/Customers";
import Reports from "./Dashboard/Reports/Reports";
import Interactions from "./Dashboard/Interactions/Interactions";
import Notifications from "./Dashboard/Notifications/Notifications";
import Settings from "./Dashboard/Settings/Settings";
import Support from "./Dashboard/Support/Support";
import { GuestRoute, ProtectedRoute } from "./RouteGuards";

function withTransition(element) {
  return <PageTransition>{element}</PageTransition>;
}

function protectedPage(element) {
  return withTransition(<ProtectedRoute>{element}</ProtectedRoute>);
}

export default function AnimatedRoute() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={withTransition(<Landing />)} />
        <Route
          path="/auth"
          element={withTransition(
            <GuestRoute>
              <Auth />
            </GuestRoute>,
          )}
        />
        <Route path="/dashboard" element={protectedPage(<DashBoard />)} />
        <Route
          path="/dashboard/customers"
          element={protectedPage(<Customers />)}
        />
        <Route
          path="/dashboard/reports"
          element={protectedPage(<Reports />)}
        />
        <Route
          path="/dashboard/interactions"
          element={protectedPage(<Interactions />)}
        />
        <Route
          path="/dashboard/notifications"
          element={protectedPage(<Notifications />)}
        />
        <Route
          path="/dashboard/settings"
          element={protectedPage(<Settings />)}
        />
        <Route path="/support" element={protectedPage(<Support />)} />
      </Routes>
    </AnimatePresence>
  );
}
