
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  UserRound,
  RefreshCw,
  LogOut,
  AlertCircle,
  ClipboardList
} from "lucide-react";

import {
  getRooms,
  checkoutRoom
} from "../services/roomService";

import { getTasks } from "../services/taskService";

function RoomDetails() {
  const { roomId } = useParams();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  // Fetch room and associated tasks

  useEffect(() => {
    const fetchRoomDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const [roomsData, tasksData] = await Promise.all([
          getRooms(),
          getTasks()
        ]);

        const selectedRoom = roomsData.find(
          item => item.id === Number(roomId)
        );

        if (!selectedRoom) {
          setError("Room not found.");
          return;
        }

        setRoom(selectedRoom);

        setTasks(
          tasksData.filter(
            task => task.room_id === selectedRoom.id
          )
        );

      } catch (err) {
        console.error("Failed to load room:", err);
        setError("Unable to load room details.");
      } finally {
        setLoading(false);
      }
    };

    fetchRoomDetails();
  }, [roomId]);

  // Checkout guest

  const handleCheckout = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to check out the guest from Room ${room.room_number}?`
    );

    if (!confirmed) return;

    try {
      setCheckingOut(true);
      setCheckoutError("");

      await checkoutRoom(room.id);

      navigate("/rooms", {
        state: {
          message: `Room ${room.room_number} checked out successfully.`
        }
      });

    } catch (err) {
      console.error("Checkout failed:", err);

      setCheckoutError(
        err.response?.data?.detail ||
        "Checkout failed. Please try again."
      );
    } finally {
      setCheckingOut(false);
    }
  };

  // Loading state

  if (loading) {
    return (
      <div className="rooms-loading">
        <RefreshCw className="spinning" size={22} />
        <p>Loading room details...</p>
      </div>
    );
  }

  // Error state

  if (error || !room) {
    return (
      <div className="rooms-error">
        <AlertCircle size={22} />
        <p>{error || "Room not found."} </p>

        <button onClick={() => navigate("/rooms")}>
          Back to Rooms
        </button>
      </div>
    );
  }

  return (
    <div className="room-details-page">

      {/* Back Navigation */}

      <button
        className="back-button"
        onClick={() => navigate("/rooms")}
      >
        <ArrowLeft size={17} />
        Back to Rooms
      </button>

      {/* Room Heading */}

      <div className="room-details-header">
        <div>
          <span className="dashboard-eyebrow">
            ROOM DETAILS
          </span>

          <h2>Room {room.room_number}</h2>

          <p>
            Manage room information and housekeeping tasks.
          </p>
        </div>

        <span className={`room-status ${room.status}`}>
          {room.status}
        </span>
      </div>

      {/* Guest Information */}

      <div className="room-details-card">

        <h3>Guest Information</h3>

        <div className="managed-room-info">
          <div className="managed-room-icon">
            <UserRound size={19} />
          </div>

          <div>
            <span>GUEST NAME</span>
            <p>{room.guest_name || "No current guest"}</p>
          </div>
        </div>

        {/* Checkout Button */}

        {room.status === "occupied" && (
          <>
            <button
              className="checkout-button"
              onClick={handleCheckout}
              disabled={checkingOut}
            >
              <LogOut size={16} />

              {checkingOut
                ? "Checking out..."
                : "Check Out Guest"}
            </button>

            {checkoutError && (
              <p className="checkout-error">
                {checkoutError}
              </p>
            )}
          </>
        )}

      </div>

      {/* Housekeeping Tasks */}

      <div className="room-details-card">

        <div className="room-tasks-heading">
          <h3>Housekeeping Tasks</h3>
          <span>{tasks.length}</span>
        </div>

        {tasks.length > 0 ? (
          tasks.map(task => (
            <div className="detail-task" key={task.id}>

              <div>
                <strong>
                  {task.task_type.replaceAll("_", " ")}
                </strong>

                <p>
                  {task.details ||
                    task.notes ||
                    "No additional details"}
                </p>

                <span>
                  {task.assigned_cleaner || "Unassigned"}
                </span>
              </div>

              <span className={`task-status ${task.status}`}>
                {task.status.replaceAll("_", " ")}
              </span>

            </div>
          ))
        ) : (
          <p className="no-room-tasks">
            No housekeeping tasks for this room.
          </p>
        )}

      </div>

    </div>
  );
}

export default RoomDetails;
