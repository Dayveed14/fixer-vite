import { useEffect } from "react";
import { getMe } from "../../api/auth.api";
import { updateStoredUser, useStoredUser } from "../../utils/currentUser";
import ChangePassword from "./ChangePassword";
import ProfilePhoto from "./ProfilePhoto";
import UserAvatar from "./UserAvatar";
import "../../dashboard/TechnicianShared.css";
import "./account.css";

const ROLE_LABELS = { user: "Customer", technician: "Technician", admin: "Admin" };

/** Settings page shared by the customer, technician and admin dashboards. */
export default function AccountSettings() {
  const user = useStoredUser();

  // Catch up with changes made elsewhere, such as a photo added in the app.
  useEffect(() => {
    getMe().then(updateStoredUser, () => {});
  }, []);

  if (!user) {
    return (
      <div className="tech-page">
        <p className="dashboard-error">You need to be logged in to view settings.</p>
      </div>
    );
  }

  const role = ROLE_LABELS[user.role] || user.role;

  return (
    <div className="tech-page">
      <div className="tech-page-header">
        <div>
          <h1>Settings</h1>
          <p>Your photo, account details and password.</p>
        </div>
      </div>

      <div className="account-grid">
        <div className="profile-card">
          <div className="profile-card-header">
            <UserAvatar user={user} size={80} />
            <div>
              <h2>
                {user.first_name} {user.last_name}
              </h2>
              <p>{role}</p>
              <ProfilePhoto user={user} />
            </div>
          </div>

          <div className="profile-field">
            <span>Email</span>
            <strong>{user.email || "—"}</strong>
          </div>

          <div className="profile-field">
            <span>Phone</span>
            <strong>{user.phone || "—"}</strong>
          </div>

          <div className="profile-field">
            <span>Role</span>
            <strong>{role}</strong>
          </div>

          <p className="profile-note">
            {user.role === "admin"
              ? "To change your name or phone, update it in the database or ask another admin."
              : "To change your name or phone number, contact support or an admin."}
          </p>
        </div>

        <ChangePassword />
      </div>
    </div>
  );
}
