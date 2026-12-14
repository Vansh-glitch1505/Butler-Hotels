
import { useEffect, useState } from "react";
import {
  DoorOpen,
  BedDouble,
  Brush,
  CheckCircle2,
  UserRound,
  CalendarDays,
  RefreshCw,
  AlertCircle,
  Hotel
} from "lucide-react";

import { getRooms } from "../services/roomService";

const statusConfig = {
  occupied: {
    label: "Occupied",
    icon: BedDouble,
    className: "occupied"
  },
  dirty: {
    label: "Needs Cleaning",
    icon: Brush,
    className: "dirty"
  },
  ready: {
    label: "Ready",
    icon: CheckCircle2,
    className: "ready"
  }
};

function StatCard({ title, value, icon: Icon, color, description }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <div className={`stat-icon ${color}`}>
          <Icon size={21} strokeWidth={1.8} />
        </div>
      </div>

      <h3 className="stat-value">{value}</h3>
      <p className="stat-title">{title}</p>
      <span className="stat-description">{description}</span>
    </div>
  );
}

function RoomCard({ room }) {
  const status = statusConfig[room.status?.toLowerCase()];
  const StatusIcon = status?.icon || Hotel;

  return (
    <div className="room-card">
      <div className="room-card-top">
        <div className="room-number">
          <span>ROOM</span>
          <h3>{room.room_number}</h3>
        </div>

        <span className={`room-status ${status?.className || ""}`}>
          <StatusIcon size={13} />
          {status?.label || room.status}
        </span>
      </div>

      <div className="room-card-divider" />

      <div className="room-guest">
        <div className="guest-icon">
          <UserRound size={17} />
        </div>

        <div className="guest-details">
          <span>GUEST</span>
          <p>{room.guest_name || "No current guest"}</p>
        </div>
      </div>

      {room.expected_arrival && (
        <div className="room-arrival">
          <CalendarDays size={15} />
          <span>Expected arrival: {room.expected_arrival}</span>
        </div>
      )}
    </div>
  );
}

function RoomSection({ title, rooms, status }) {
  const config = statusConfig[status];

  return (
    <section className="room-section">
      <div className="room-section-header">
        <div className="room-section-title">
          <span className={`section-indicator ${status}`} />
          <h3>{title}</h3>
          <span className="room-count">{rooms.length}</span>
        </div>
      </div>

      {rooms.length > 0 ? (
        <div className="room-grid">
          {rooms.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      ) : (
        <div className="empty-rooms">
          No rooms in this category.
        </div>
      )}
    </section>
  );
}

function Dashboard() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRooms = async () => {
    try {
      setError("");
      setLoading(true);

      const data = await getRooms();
      setRooms(data);
    } catch (err) {
      console.error("Failed to fetch rooms:", err);
      setError(
        err.response?.data?.detail ||
        "Unable to load rooms. Please check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const occupiedRooms = rooms.filter(
    (room) => room.status?.toLowerCase() === "occupied"
  );

  const dirtyRooms = rooms.filter(
    (room) => room.status?.toLowerCase() === "dirty"
  );

  const readyRooms = rooms.filter(
    (room) => room.status?.toLowerCase() === "ready"
  );

  return (
    <div className="dashboard">

      {/* Dashboard Heading */}

      <div className="dashboard-heading">
        <div>
          <p className="dashboard-eyebrow">OVERVIEW</p>
          <h2>Welcome back!</h2>
          <p className="dashboard-description">
            Here's what's happening across your hotel today.
          </p>
        </div>

        <button
          className="refresh-button"
          onClick={fetchRooms}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "spinning" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Loading State */}

      {loading && (
        <div className="dashboard-message">
          <RefreshCw size={22} className="spinning" />
          <p>Loading room information...</p>
        </div>
      )}

      {/* Error State */}

      {!loading && error && (
        <div className="dashboard-error">
          <AlertCircle size={21} />
          <div>
            <strong>Something went wrong</strong>
            <p>{error}</p>
          </div>
          <button onClick={fetchRooms}>Try again</button>
        </div>
      )}

      {/* Dashboard Data */}

      {!loading && !error && (
        <>
          <div className="stats-grid">
            <StatCard
              title="Total Rooms"
              value={rooms.length}
              icon={Hotel}
              color="sage"
              description="Across your property"
            />

            <StatCard
              title="Occupied Rooms"
              value={occupiedRooms.length}
              icon={BedDouble}
              color="blue"
              description="Currently occupied"
            />

            <StatCard
              title="Dirty Rooms"
              value={dirtyRooms.length}
              icon={Brush}
              color="orange"
              description="Awaiting housekeeping"
            />

            <StatCard
              title="Ready Rooms"
              value={readyRooms.length}
              icon={CheckCircle2}
              color="green"
              description="Available for guests"
            />
          </div>

          {/* Room Overview */}

          <div className="room-overview-heading">
            <div>
              <h2>Room Overview</h2>
              <p>Monitor the status of every room in your hotel.</p>
            </div>

            <span className="total-room-label">
              {rooms.length} Total Rooms
            </span>
          </div>

          <RoomSection
            title="Occupied Rooms"
            rooms={occupiedRooms}
            status="occupied"
          />

          <RoomSection
            title="Needs Cleaning"
            rooms={dirtyRooms}
            status="dirty"
          />

          <RoomSection
            title="Ready Rooms"
            rooms={readyRooms}
            status="ready"
          />
        </>
      )}
    </div>
  );
}

export default Dashboard;
