import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";

import { useAuthStore } from "@/store/authStore";
import { fetchMe } from "@/services/auth";
import { ForgotPasswordPage } from "@/pages/auth/ForgotPasswordPage";
import { LoginPage } from "@/pages/auth/LoginPage";
import { ResetPasswordPage } from "@/pages/auth/ResetPasswordPage";
import { SignupPage } from "@/pages/auth/SignupPage";
import { DashboardPage } from "@/pages/dashboard/DashboardPage";
import { NewProposalPage } from "@/pages/proposal/NewProposalPage";
import { ProposalEditorPage } from "@/pages/proposal/ProposalEditorPage";
import { SettingsPage } from "@/pages/settings/SettingsPage";
import { SharePage } from "@/pages/share/SharePage";
import { LandingPage } from "@/pages/landing/LandingPage";

function AuthBootstrap() {
  const access = useAuthStore((s) => s.access);
  const setUser = useAuthStore((s) => s.setUser);

  useEffect(() => {
    if (!access) return;
    let cancelled = false;
    void (async () => {
      try {
        const me = await fetchMe();
        if (!cancelled) setUser(me);
      } catch {
        if (!cancelled) useAuthStore.getState().clearAuth();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [access, setUser]);

  return null;
}

function ProtectedRoute() {
  const access = useAuthStore((s) => s.access);
  const location = useLocation();
  if (!access) {
    return <Navigate to="/" replace state={{ from: location.pathname + location.search }} />;
  }
  return <Outlet />;
}

export default function App() {
  return (
    <>
      <AuthBootstrap />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/share/:publicId" element={<SharePage />} />
        <Route path="/" element={<LandingPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/app" element={<DashboardPage />} />
          <Route path="/app/new" element={<NewProposalPage />} />
          <Route path="/app/proposals/:id" element={<ProposalEditorPage />} />
          <Route path="/app/settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
