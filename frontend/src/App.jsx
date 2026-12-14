
import { useState } from "react";
import { Routes, Route, Outlet } from "react-router-dom";

import Sidebar from "./components/layout/sidebar";
import Topbar from "./components/layout/Topbar";

import Dashboard from "./pages/Dashboard";
import Rooms from "./pages/Rooms";
import RoomDetails from "./pages/RoomDetails";
import Tasks from "./pages/Tasks";
import GuestRequests from "./pages/GuestRequests";
import GuestPortal from "./pages/GuestPortal";

function StaffLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-layout">
        <Topbar
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/guest" element={<GuestPortal />} />

      <Route element={<StaffLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/rooms/:roomId" element={<RoomDetails />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route
          path="/guest-requests"
          element={<GuestRequests />}
        />
      </Route>
    </Routes>
  );
}

export default App;
