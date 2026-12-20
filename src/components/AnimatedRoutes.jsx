import { AnimatePresence } from "framer-motion";
import { Route, Routes, useLocation } from "react-router-dom";
import Landing from "./Landing/Landing";
import Auth from "./Auth/Auth";
import PageTransition from "./PageTransition";
import DashBoard from "./Dashboard/Dashboard";
import Customers from "./Dashboard/Customers/Customers";

export default function AnimatedRoute() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <PageTransition>
              <Landing />
            </PageTransition>
          }
        />
        <Route
          path="/auth"
          element={
            <PageTransition>
              <Auth />
            </PageTransition>
          }
        />
        <Route
          path="/dashboard"
          element={
            <PageTransition>
              <DashBoard />
            </PageTransition>
          }
        />
        <Route
          path="/dashboard/customers"
          element={
            <PageTransition>
              <Customers />
            </PageTransition>
          }
        />
      </Routes>
    </AnimatePresence>
  );
}
