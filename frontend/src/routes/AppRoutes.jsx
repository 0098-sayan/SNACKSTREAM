import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import ProtectedRoute, { GuestRoute } from "../components/ProtectedRoute";
import { FullPageLoader } from "../components/ui";
import { ROLES } from "../contexts/AuthContext";
import ScrollToTop from "../components/ScrollToTop";

const Home = lazy(() => import("../pages/general/Home"));
const Explore = lazy(() => import("../pages/general/Explore"));
const Watch = lazy(() => import("../pages/general/Watch"));
const Saved = lazy(() => import("../pages/general/Saved"));
const Account = lazy(() => import("../pages/general/Account"));
const NotFound = lazy(() => import("../pages/general/NotFound"));
const Profile = lazy(() => import("../pages/food-partner/Profile"));
const Dashboard = lazy(() => import("../pages/food-partner/Dashboard"));
const CreateFood = lazy(() => import("../pages/food-partner/CreateFood"));
const ChooseRegister = lazy(() => import("../pages/auth/ChooseRegister"));
const UserLogin = lazy(() => import("../pages/auth/UserLogin"));
const UserRegister = lazy(() => import("../pages/auth/UserRegister"));
const FoodPartnerLogin = lazy(() => import("../pages/auth/FoodPartnerLogin"));
const FoodPartnerRegister = lazy(() => import("../pages/auth/FoodPartnerRegister"));

const guest = (el) => <GuestRoute>{el}</GuestRoute>;

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Suspense fallback={<FullPageLoader />}>
        <Routes>
          {/* Auth */}
          <Route path="/register" element={guest(<ChooseRegister />)} />
          <Route path="/user/register" element={guest(<UserRegister />)} />
          <Route path="/user/login" element={guest(<UserLogin />)} />
          <Route path="/food-partner/register" element={guest(<FoodPartnerRegister />)} />
          <Route path="/food-partner/login" element={guest(<FoodPartnerLogin />)} />

          <Route element={<AppLayout />}>
            {/* Public */}
            <Route index element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/watch/:id" element={<Watch />} />
            <Route path="/food-partner/:id" element={<Profile />} />

            {/* Customers */}
            <Route
              path="/saved"
              element={
                <ProtectedRoute role={ROLES.USER}>
                  <Saved />
                </ProtectedRoute>
              }
            />
            <Route
              path="/account"
              element={
                <ProtectedRoute role={ROLES.USER}>
                  <Account />
                </ProtectedRoute>
              }
            />

            {/* Food partners */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute role={ROLES.PARTNER}>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/create-food"
              element={
                <ProtectedRoute role={ROLES.PARTNER}>
                  <CreateFood />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
