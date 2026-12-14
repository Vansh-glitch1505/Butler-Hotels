
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BedDouble,
  Brush,
  CheckCircle2,
  DoorOpen,
  UserRound,
  ClipboardList,
  RefreshCw,
  AlertCircle
} from "lucide-react";

import { getRooms } from "../services/roomService";
import { getTasks } from "../services/taskService";

const filters = [
  { label: "All Rooms", value: "all" },
  { label: "Occupied", value: "occupied" },
  { label: "Dirty", value: "dirty" },
  { label: "Ready", value: "ready" }
];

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

function Rooms() {
  const navigate = useNavigate();
  
  const [rooms, setRooms] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [roomsData, tasksData] = await Promise.all([
        getRooms(),
        getTasks()
      ]);

      setRooms(roomsData);
      setTasks(tasksData);
    } catch (err) {
      console.error("Failed to load rooms:", err);
      setError("Unable to load room information. Please check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredRooms = useMemo(() => {
    if (activeFilter === "all") return rooms;

    return rooms.filter(
      room => room.status?.toLowerCase() === activeFilter
    );
  }, [rooms, activeFilter]);

  const getRoomTaskCount = (roomId) => {
    return tasks.filter(
      task =>
        task.room_id === roomId &&
        task.status !== "completed"
    ).length;
  };

  const counts = {
    all: rooms.length,
    occupied: rooms.filter(r => r.status === "occupied").length,
    dirty: rooms.filter(r => r.status === "dirty").length,
    ready: rooms.filter(r => r.status === "ready").length
  };

  if (loading) {
    return (
      <div className="rooms-loading">
        <RefreshCw className="spinning" size={23} />
        <p>Loading room information...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rooms-error">
        <AlertCircle size={22} />
        <p>{error}</p>
        <button onClick={fetchData}>Try again</button>
      </div>
    );
  }

  return (
    <div className="rooms-page">

      <div className="rooms-page-heading">
        <div>
          <p className="dashboard-eyebrow">PROPERTY MANAGEMENT</p>
          <h2>Room Management</h2>
          <p>Manage room availability and housekeeping activity.</p>
        </div>

        <button className="refresh-button" onClick={fetchData}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Room Statistics */}

      <div className="room-summary-grid">
        <div className="room-summary-card">
          <DoorOpen size={20} />
          <div>
            <h3>{counts.all}</h3>
            <p>Total Rooms</p>
          </div>
        </div>

        <div className="room-summary-card occupied-summary">
          <BedDouble size={20} />
          <div>
            <h3>{counts.occupied}</h3>
            <p>Occupied</p>
          </div>
        </div>

        <div className="room-summary-card dirty-summary">
          <Brush size={20} />
          <div>
            <h3>{counts.dirty}</h3>
            <p>Needs Cleaning</p>
          </div>
        </div>

        <div className="room-summary-card ready-summary">
          <CheckCircle2 size={20} />
          <div>
            <h3>{counts.ready}</h3>
            <p>Ready</p>
          </div>
        </div>
      </div>

      {/* Filters */}

      <div className="rooms-filter-section">
        <div>
          <h3>All Rooms</h3>
          <p>Browse and manage your hotel rooms.</p>
        </div>

        <div className="room-filters">
          {filters.map(filter => (
            <button
              key={filter.value}
              className={`room-filter ${
                activeFilter === filter.value ? "active" : ""
              }`}
              onClick={() => setActiveFilter(filter.value)}
            >
              {filter.label}
              <span>{counts[filter.value]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Room Cards */}

      {filteredRooms.length > 0 ? (
        <div className="managed-room-grid">
          {filteredRooms.map(room => {
            const status = statusConfig[room.status?.toLowerCase()];
            const StatusIcon = status?.icon || DoorOpen;

            return (
              <div
                className="managed-room-card"
                key={room.id}
                onClick={() => navigate(`/rooms/${room.id}`)}
                style={{ cursor: "pointer" }}
              >
                <div className="managed-room-top">
                  <div>
                    <span className="room-label">ROOM NUMBER</span>
                    <h3>{room.room_number}</h3>
                  </div>

                  <span className={`room-status ${status?.className || ""}`}>
                    <StatusIcon size={13} />
                    {status?.label || room.status}
                  </span>
                </div>

                <div className="managed-room-divider" />

                <div className="managed-room-info">
                  <div className="managed-room-icon">
                    <UserRound size={17} />
                  </div>

                  <div>
                    <span>GUEST</span>
                    <p>{room.guest_name || "No current guest"}</p>
                  </div>
                </div>

                <div className="managed-room-bottom">
                  <div>
                    <ClipboardList size={15} />
                    <span>
                      {getRoomTaskCount(room.id)} active tasks
                    </span>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div className="rooms-empty">
          <DoorOpen size={28} />
          <h3>No rooms found</h3>
          <p>There are no rooms in this category.</p>
        </div>
      )}
    </div>
  );
}

export default Rooms;
