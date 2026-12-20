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

function withTransition(element) {
  return <PageTransition>{element}</PageTransition>;
}

export default function AnimatedRoute() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={withTransition(<Landing />)} />
        <Route path="/auth" element={withTransition(<Auth />)} />
        <Route path="/dashboard" element={withTransition(<DashBoard />)} />
        <Route
          path="/dashboard/customers"
          element={withTransition(<Customers />)}
        />
        <Route
          path="/dashboard/reports"
          element={withTransition(<Reports />)}
        />
        <Route
          path="/dashboard/interactions"
          element={withTransition(<Interactions />)}
        />
        <Route
          path="/dashboard/notifications"
          element={withTransition(<Notifications />)}
        />
        <Route
          path="/dashboard/settings"
          element={withTransition(<Settings />)}
        />
        <Route path="/support" element={withTransition(<Support />)} />
      </Routes>
    </AnimatePresence>
  );
}
