
import { useState } from "react";
import {
  Menu,
  Bell,
  ChevronDown,
  LayoutDashboard,
  UserRound,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

const pageTitles = {
  "/": "Dashboard",
  "/rooms": "Rooms",
  "/tasks": "Housekeeping Tasks",
  "/guest-requests": "Guest Requests",
};

function Topbar({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);

  const currentPage =
    pageTitles[location.pathname] || "Dashboard";

  const goTo = (path) => {
    setProfileOpen(false);
    navigate(path);
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <div>
          <h1 className="topbar-title">{currentPage}</h1>
          <p className="topbar-subtitle">
            Manage your hotel operations
          </p>
        </div>
      </div>

      <div className="topbar-right">
        <button
          className="notification-button"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="notification-dot" />
        </button>

        <div className="profile-menu-container">
          <button
            className="profile profile-trigger"
            onClick={() => setProfileOpen(!profileOpen)}
            aria-expanded={profileOpen}
          >
            <div className="profile-avatar">B</div>

            <div className="profile-info">
              <span className="profile-name">Administrator</span>
              <span className="profile-role">Hotel Staff</span>
            </div>

            <ChevronDown
              size={16}
              className={`profile-chevron ${
                profileOpen ? "rotated" : ""
              }`}
            />
          </button>

          {profileOpen && (
            <div className="profile-dropdown">
              <button onClick={() => goTo("/")}>
                <LayoutDashboard size={17} />
                <span>
                  <strong>Staff Dashboard</strong>
                  <small>Hotel operations</small>
                </span>
              </button>

              <button onClick={() => goTo("/guest")}>
                <UserRound size={17} />
                <span>
                  <strong>Guest Portal</strong>
                  <small>Submit a service request</small>
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;
