import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Landing from "./components/homepage/Landing";
import AdminLogin from "./components/admin/AdminLogin";
import AdminDashboard from "./components/admin/AdminDashboard";
import AuthProvider from "./components/admin/auth/AuthProvider";
import RequireAuth from "./components/admin/auth/RequireAuth";

function App() {
  return (
    <BrowserRouter>
      {/* Wraps everything so the session check runs once, no matter which URL
          the user lands on. It's a no-op when there's no stored token. */}
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <RequireAuth>
                <AdminDashboard />
              </RequireAuth>
            }
          />
          {/* anything else goes home rather than rendering a blank screen */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
