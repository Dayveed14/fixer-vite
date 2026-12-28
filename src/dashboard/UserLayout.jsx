import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import api from "../api/client";
import { notificationLink } from "../utils/notificationLink";
import {
  FaBars,
  FaTimes,
  FaTachometerAlt,
  FaTicketAlt,
  FaRobot,
  FaBoxOpen,
  FaComments,
  FaCog,
  FaBell,
  FaSearch,
  FaSignOutAlt,
  FaChevronDown,
  FaTools,
} from "react-icons/fa";

import logo from "../components/img/logo.png";
import RouteErrorBoundary from "../components/components/RouteErrorBoundary";
import "./UserLayout.css";
import UserAvatar from "../components/account/UserAvatar";
import { useStoredUser } from "../utils/currentUser";

const UserLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifFetchError, setNotifFetchError] = useState(false);
  const user = useStoredUser();
  const location = useLocation();
  const navigate = useNavigate();


  const loadNotifications = async () => {
    if (!user?.id) return;

    try {
      const res = await api.get(`/api/notifications`, {
        params: { user_id: user.id, role: user.role },
      });

      setNotifications(res.data.notifications);
      setUnreadCount(res.data.unread);
      setNotifFetchError(false);
    } catch (err) {
      console.error(err);
      setNotifFetchError(true);
    }
  };

  useEffect(() => {
    loadNotifications();

    // Poll every 30s so the badge updates without a full page reload.
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const markOneRead = async (notif) => {
    if (notif.is_read) return;

    try {
      await api.patch(`/api/notifications/${notif.id}/read`);

      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, is_read: 1 } : n)),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error(err);
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch(`/api/notifications/read-all`, {
        user_id: user.id,
        role: user.role,
      });

      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  const logout = async () => {
    // The token lives in an httpOnly cookie now, which JS can't clear
    // itself — has to ask the server to do it. Still proceed with the
    // local cleanup/redirect even if that call fails, so a flaky
    // network doesn't strand someone on a screen they can't use.
    try {
      await api.post(`/api/users/logout`);
    } catch {
      // ignore — we're logging out either way
    }
    localStorage.removeItem("user");
    navigate("/login");
  };

  const menuItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: <FaTachometerAlt />,
    },
    {
      name: "Book a Service",
      path: "/bookservice",
      icon: <FaTools />,
    },
    {
      name: "Book a Call",
      path: "/book",
      icon: <FaTicketAlt />,
    },
    {
      name: "Smart Diagnosis",
      path: "/diagnosis",
      icon: <FaRobot />,
    },
    {
      name: "Mail-In Repair",
      path: "/mailin",
      icon: <FaBoxOpen />,
    },
    {
      name: "Shipments",
      path: "/usershipments",
      icon: <FaBoxOpen />,
    },
    {
      name: "Appointments",
      path: "/user/appointments",
      icon: <FaComments />,
    },
    {
      name: "Settings",
      path: "/user/settings",
      icon: <FaCog />,
    },
  ];

  return (
    <div className="layout">
      {/* Sidebar */}

      <aside className={`sidebar ${sidebarOpen ? "show-sidebar" : ""}`}>
        <div className="logo">
          <Link to="/">
            {" "}
            <img src={logo} alt="Fixer Logo" className="logo" />
          </Link>

          <button
            className="menu-btn"
            onClick={() => setSidebarOpen((prev) => !prev)}>
            {sidebarOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>

        <nav>
          {menuItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className={`nav-link ${
                location.pathname === item.path ? "active-link" : ""
              }`}>
              {item.icon}
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>

        <button className="logout-btn" onClick={logout}>
          <FaSignOutAlt />
          Logout
        </button>
      </aside>

      {/* Main */}

      <div className="main">
        {/* Topbar */}

        <header className="topbar">
          <button className="menu-btn" onClick={() => setSidebarOpen(true)}>
            <FaBars />
          </button>

          {/* Search */}

          <div className="search-box">
            <FaSearch />

            <input type="text" placeholder="Search..." />
          </div>

          {/* Right */}

          <div className="top-right">
            <div className="notif-wrapper">
              <button
                className="icon-btn"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileMenu(false);
                }}>
                <FaBell />
                {unreadCount > 0 && (
                  <span className="badge">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="dropdown notif-dropdown">
                  <div className="notif-header">
                    <span>Notifications</span>
                    {unreadCount > 0 && (
                      <button className="mark-all-btn" onClick={markAllRead}>
                        Mark all read
                      </button>
                    )}
                  </div>

                  {notifFetchError ? (
                    <p className="notif-empty notif-error">
                      Couldn't load notifications. Check your connection and try
                      again.
                    </p>
                  ) : notifications.length === 0 ? (
                    <p className="notif-empty">No notifications yet.</p>
                  ) : (
                    <div className="notif-list">
                      {notifications.map((notif) => (
                        <button
                          key={notif.id}
                          className={`notif-item ${notif.is_read ? "" : "unread"}`}
                          onClick={() => {
                            markOneRead(notif);
                            const link = notificationLink(notif, "user");
                            if (link) {
                              setNotifOpen(false);
                              navigate(link);
                            }
                          }}>
                          <span className="notif-title">{notif.title}</span>
                          <span className="notif-message">{notif.message}</span>
                          <span className="notif-time">
                            {new Date(notif.created_at).toLocaleString()}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div
              className="profile"
              onClick={() => {
                setProfileMenu(!profileMenu);
                setNotifOpen(false);
              }}>
              <UserAvatar user={user} size={42} />

              <div className="profile-info">
                <h4>{user?.first_name}</h4>
                <p>{user?.role}</p>
              </div>

              <FaChevronDown />

              {profileMenu && (
                <div className="dropdown">
                  <Link to="/user/settings">Profile & password</Link>

                  <button onClick={logout}>Logout</button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}

        <main className="page-content">
          <RouteErrorBoundary>
            <Outlet />
          </RouteErrorBoundary>
        </main>
      </div>
    </div>
  );
};

export default UserLayout;
