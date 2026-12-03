import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { observer } from "mobx-react-lite";
import Loginform from "./pages/LoginForm/loginform";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ProtectedRoute from "./components/ProtectedRoute";
import Forgotpassword from "./pages/ForgotPassword/forgotpassword";
import "./App.css";
import VerifyEmail from "./pages/VerifyEmail/VerifyEmail";
import AdminRoute from "./components/AdminRoute";
import Register from "./pages/RegisterForm/registrationform";
import { useStore } from "./stores/StoreContext";
import ErrorBoundary from "./components/ErrorBoundary";
import LandingPage from "./pages/LandingPage/LandingPage";
import AdminDashboard from "./pages/AdminDashboard/AdminDashboard";
import AdminPanel from "./pages/AdminPanel/AdminPanel";
import AddUser from "./pages/AddUser/AddUser";
import EditUser from "./pages/EditUser/EditUser";
import Profile from "./pages/Profile/Profile";
import EditProfile from "./pages/EditProfile/Editprofile";
import Settings from "./pages/Settings/settings";
import Changepassword from "./pages/ChangePassword/ChangePassword";
import ResetPassword from "./pages/ResetPassword/ResetPassword";
import ActiveSessions from "./pages/Settings/ActiveSessions";
import HelpSupport from "./pages/HelpSupport/HelpSupport";
import AcceptInvite from "./pages/AcceptInvite/AcceptInvite";
import { preloadAuthBanner } from "./utils/authBannerPreload";

preloadAuthBanner();

if (!toast.__deduped) {
  ["error", "success", "info", "warning"].forEach((type) => {
    const original = toast[type].bind(toast);
    toast[type] = (content, options = {}) => {
      const toastId =
        options?.toastId ||
        (typeof content === "string" ? content.trim() : undefined);
      if (toastId && toast.isActive(toastId)) {
        return toastId;
      }
      toast.dismiss();
      toast.clearWaitingQueue();
      return original(content, toastId ? { ...options, toastId } : options);
    };
  });
  toast.__deduped = true;
}

function App() {
  const { themeStore, userStore } = useStore();
  useEffect(() => {
    themeStore.initializeTheme();
    preloadAuthBanner();
  }, [themeStore]);

  useEffect(() => {
    const initializeApp = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        userStore.setAuthLoading(false);
        return;
      }

      await userStore.fetchProfile();
    };

    initializeApp();
  }, [userStore]);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/verify-email/:token" element={<VerifyEmail />} />
          <Route path="/accept-invite/:token" element={<AcceptInvite />} />

          <Route 
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings/change-password"
            element={
              <ProtectedRoute>
                <Changepassword />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/edit"
            element={
              <ProtectedRoute>
                <EditProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/EditProfile"
            element={<Navigate to="/profile/edit" replace />}
          />
          <Route
            path="/active-sessions"
            element={
              <ProtectedRoute>
                <ActiveSessions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/help"
            element={
              <ProtectedRoute>
                <HelpSupport />
              </ProtectedRoute>
            }
          />
          <Route path="/support" element={<Navigate to="/help" replace />} />

          <Route
            path="/admin"
            element={<Navigate to="/admin/dashboard" replace />}
          />
          <Route
            path="/admin/dashboard"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <AdminRoute>
                <AdminPanel />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/users/new"
            element={
              <AdminRoute>
                <AddUser />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/users/addNewUser"
            element={<Navigate to="/admin/users/new" replace />}
          />
          <Route
            path="/admin/users/:id/view"
            element={<Navigate to="/admin/users" replace />}
          />
          <Route
            path="/admin/users/:id/edit"
            element={
              <AdminRoute>
                <EditUser />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/users/:id/userEdit"
            element={<Navigate to="/admin/users" replace />}
          />

          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Loginform />} />
          <Route path="/forgotpassword" element={<Forgotpassword />} />
          <Route path="/forgot-password" element={<Forgotpassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
        </Routes>
        <ToastContainer
          position="top-center"
          autoClose={2600}
          limit={1}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
        />
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default observer(App);
