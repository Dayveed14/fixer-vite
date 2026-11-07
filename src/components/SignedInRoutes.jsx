import { Outlet, Navigate, useLocation } from "react-router-dom";

/**
 * Pages any signed-in role can open (customer, technician, admin), such
 * as a video call. Signed-out visitors go to sign in and come back here.
 */
export default function SignedInRoutes() {
  const location = useLocation();
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  if (["user", "technician", "admin"].includes(user?.role)) return <Outlet />;

  return <Navigate to="/login" replace state={{ from: location.pathname }} />;
}
