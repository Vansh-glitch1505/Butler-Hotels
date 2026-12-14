
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  DoorOpen,
  ClipboardList,
  MessageSquare,
  Hotel,
  X
} from "lucide-react";

const navigation = [
  {
    name: "Dashboard",
    path: "/",
    icon: LayoutDashboard
  },
  {
    name: "Rooms",
    path: "/rooms",
    icon: DoorOpen
  },
  {
    name: "Tasks",
    path: "/tasks",
    icon: ClipboardList
  },
  {
    name: "Guest Requests",
    path: "/guest-requests",
    icon: MessageSquare
  }
];

function Sidebar({ isOpen, onClose }) {
  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? "show" : ""}`}
        onClick={onClose}
      />

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-icon">
              <Hotel size={23} strokeWidth={2} />
            </div>

            <span className="brand-name">butler<span>.</span></span>
          </div>

          <button
            className="mobile-close"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={21} />
          </button>
        </div>

        <div className="sidebar-content">
          <p className="nav-section-title">WORKSPACE</p>

          <nav className="navigation">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                  onClick={onClose}
                >
                  <Icon size={19} strokeWidth={1.9} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-footer-icon">
            <Hotel size={19} />
          </div>

          <div className="sidebar-footer-text">
            <p>Butler Operations</p>
            <span>Hotel Management</span>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
