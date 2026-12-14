
import { useEffect, useState } from "react";
import { getTasks, assignTask, completeTask } from "../services/taskService";
import { getRooms } from "../services/roomService";

const CLEANERS = ["Rahul Sharma", "Amit Patel", "Priya Singh"];

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingTask, setUpdatingTask] = useState(null);

  const fetchData = async () => {
    try {
      setError("");

      const [tasksData, roomsData] = await Promise.all([
        getTasks(),
        getRooms(),
      ]);

      setTasks(tasksData);
      setRooms(roomsData);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load tasks. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAssign = async (taskId, cleanerName) => {
    if (!cleanerName) return;

    try {
      setUpdatingTask(taskId);
      setError("");

      await assignTask(taskId, cleanerName);
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to assign cleaner. Please try again."
      );
    } finally {
      setUpdatingTask(null);
    }
  };

  const handleComplete = async (taskId) => {
    try {
      setUpdatingTask(taskId);
      setError("");

      await completeTask(taskId);
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to complete task. Please try again."
      );
    } finally {
      setUpdatingTask(null);
    }
  };

  const getRoomNumber = (roomId) => {
    const room = rooms.find((item) => item.id === roomId);
    return room ? room.room_number : roomId;
  };

  if (loading) {
    return <div className="page-content">Loading tasks...</div>;
  }

  return (
    <div className="page-content tasks-page">
      <div className="page-header">
        <div>
          <h1>Housekeeping Tasks</h1>
          <p>Manage cleaner assignments and task completion.</p>
        </div>

        <button
          className="secondary-button"
          onClick={fetchData}
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="tasks-summary">
        <div className="task-summary-card">
          <span>Total Tasks</span>
          <h2>{tasks.length}</h2>
        </div>

        <div className="task-summary-card">
          <span>Pending</span>
          <h2>
            {tasks.filter((task) => task.status === "pending").length}
          </h2>
        </div>

        <div className="task-summary-card">
          <span>In Progress</span>
          <h2>
            {tasks.filter((task) => task.status === "in_progress").length}
          </h2>
        </div>

        <div className="task-summary-card">
          <span>Completed</span>
          <h2>
            {tasks.filter((task) => task.status === "completed").length}
          </h2>
        </div>
      </div>

      {tasks.length === 0 ? (
        <div className="empty-state">
          <h3>No tasks yet</h3>
          <p>New housekeeping tasks will appear here.</p>
        </div>
      ) : (
        <div className="tasks-list">
          {tasks.map((task) => (
            <div className="task-card" key={task.id}>
              <div className="task-card-header">
                <div>
                  <span className="task-room">
                    Room {getRoomNumber(task.room_id)}
                  </span>

                  <h3>
                    {(task.task_type || "Task")
                      .replaceAll("_", " ")
                      .replace(/\b\w/g, (char) => char.toUpperCase())}
                  </h3>
                </div>

                <span
                  className={`task-status ${task.status}`}
                >
                  {task.status.replaceAll("_", " ")}
                </span>
              </div>

              <p className="task-details">
                {task.details || task.notes || "No additional details."}
              </p>

              <div className="task-card-footer">
                <div className="task-assignment">
                  <label>Assigned cleaner</label>

                  <select
                    value={task.assigned_cleaner || ""}
                    onChange={(e) =>
                      handleAssign(task.id, e.target.value)
                    }
                    disabled={
                      task.status === "completed" ||
                      updatingTask === task.id
                    }
                  >
                    <option value="">Unassigned</option>

                    {CLEANERS.map((cleaner) => (
                      <option key={cleaner} value={cleaner}>
                        {cleaner}
                      </option>
                    ))}
                  </select>
                </div>

                {task.status !== "completed" && (
                  <button
                    className="complete-button"
                    onClick={() => handleComplete(task.id)}
                    disabled={updatingTask === task.id}
                  >
                    {updatingTask === task.id
                      ? "Updating..."
                      : "Mark Completed"}
                  </button>
                )}

                {task.status === "completed" && (
                  <span className="completed-label">
                    Completed
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Tasks;
