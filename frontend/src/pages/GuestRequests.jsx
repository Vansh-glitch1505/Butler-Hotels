
import { useEffect, useMemo, useState } from "react";
import { getRooms } from "../services/roomService";

import {
  getGuestRequests,
  approveGuestAction,
  rejectGuestAction,
} from "../services/guestRequestService";

function GuestRequests() {
  const [requests, setRequests] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [activeTab, setActiveTab] = useState("review");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingAction, setUpdatingAction] = useState(null);

  const fetchData = async () => {
    try {
      setError("");

      const [requestsData, roomsData] = await Promise.all([
        getGuestRequests(),
        getRooms(),
      ]);

      setRequests(requestsData);
      setRooms(roomsData);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load guest requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getRoomNumber = (roomId) => {
    const room = rooms.find((room) => room.id === roomId);
    return room?.room_number || roomId;
  };

  const needsAttention = (request) => {
    const actions = request.extracted_actions || [];

    return (
      actions.length === 0 ||
      actions.some(
        (action) =>
          action.requires_review &&
          action.status !== "processed" &&
          action.status !== "rejected"
      )
    );
  };

  const reviewRequests = useMemo(
    () => requests.filter(needsAttention),
    [requests]
  );

  const processedRequests = useMemo(
    () => requests.filter((request) => !needsAttention(request)),
    [requests]
  );

  const visibleRequests =
    activeTab === "review"
      ? reviewRequests
      : activeTab === "processed"
        ? processedRequests
        : requests;

  const handleReview = async (requestId, actionIndex, decision) => {
    const key = `${requestId}-${actionIndex}`;

    try {
      setUpdatingAction(key);
      setError("");

      if (decision === "approve") {
        await approveGuestAction(requestId, actionIndex);
      } else {
        await rejectGuestAction(requestId, actionIndex);
      }

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to update this action. Please try again."
      );
    } finally {
      setUpdatingAction(null);
    }
  };

  const getRequestLabel = (request) => {
    const actions = request.extracted_actions || [];

    if (actions.length === 0) return "Manual Review";
    if (needsAttention(request)) return "Needs Review";

    if (actions.every((action) => action.status === "rejected")) {
      return "Rejected";
    }

    return "Processed";
  };

  if (loading) {
    return (
      <div className="page-content">
        Loading guest requests...
      </div>
    );
  }

  return (
    <div className="page-content guest-requests-page">
      <div className="page-header">
        <div>
          <h1>Guest Requests</h1>
          <p>Review guest messages and manage their requests.</p>
        </div>

        <button className="secondary-button" onClick={fetchData}>
          Refresh
        </button>
      </div>

      {error && (
        <div className="error-message">{error}</div>
      )}

      <div className="request-tabs">
        <button
          className={activeTab === "review" ? "active" : ""}
          onClick={() => setActiveTab("review")}
        >
          Needs Review
          <span>{reviewRequests.length}</span>
        </button>

        <button
          className={activeTab === "all" ? "active" : ""}
          onClick={() => setActiveTab("all")}
        >
          All Requests
          <span>{requests.length}</span>
        </button>

        <button
          className={activeTab === "processed" ? "active" : ""}
          onClick={() => setActiveTab("processed")}
        >
          Processed
          <span>{processedRequests.length}</span>
        </button>
      </div>

      {visibleRequests.length === 0 ? (
        <div className="empty-state">
          <h3>
            {activeTab === "review"
              ? "All caught up!"
              : "No requests found"}
          </h3>

          <p>
            {activeTab === "review"
              ? "There are no guest requests waiting for review."
              : "Guest requests will appear here."}
          </p>
        </div>
      ) : (
        <div className="guest-requests-list">
          {visibleRequests.map((request) => (
            <div className="guest-request-card" key={request.id}>
              <div className="guest-request-header">
                <div>
                  <span className="request-room">
                    Room {getRoomNumber(request.room_id)}
                  </span>

                  <h3>Guest Request #{request.id}</h3>
                </div>

                <span
                  className={`request-status ${
                    getRequestLabel(request) === "Processed"
                      ? "processed"
                      : getRequestLabel(request) === "Rejected"
                        ? "rejected"
                        : "needs-review"
                  }`}
                >
                  {getRequestLabel(request)}
                </span>
              </div>

              <div className="original-request">
                <span>GUEST MESSAGE</span>
                <p>"{request.original_request}"</p>
              </div>

              <div className="extracted-actions">
                <h4>AI interpretation</h4>

                {(request.extracted_actions || []).length === 0 ? (
                  <div className="manual-review-message">
                    <strong>Staff attention required</strong>
                    <p>
                      The AI couldn't extract a clear action from this
                      message. Please review the original request manually.
                    </p>

                    {request.review_reason && (
                      <p>{request.review_reason}</p>
                    )}
                  </div>
                ) : (
                  request.extracted_actions.map((action, index) => {
                    const isReviewable =
                      action.requires_review &&
                      action.status !== "processed" &&
                      action.status !== "rejected";

                    const actionKey = `${request.id}-${index}`;

                    return (
                      <div className="extracted-action" key={index}>
                        <div className="action-information">
                          <strong>
                            {(action.type || "Action")
                              .replaceAll("_", " ")
                              .replace(/\b\w/g, (char) =>
                                char.toUpperCase()
                              )}
                          </strong>

                          <p>{action.details}</p>

                          <span
                            className={`action-status ${
                              action.status === "processed"
                                ? "processed"
                                : action.status === "rejected"
                                  ? "rejected"
                                  : "pending"
                            }`}
                          >
                            {action.status?.replaceAll("_", " ") || "Pending"}
                          </span>
                        </div>

                        {isReviewable && (
                          <div className="review-buttons">
                            <button
                              className="approve-button"
                              disabled={updatingAction === actionKey}
                              onClick={() =>
                                handleReview(request.id, index, "approve")
                              }
                            >
                              {updatingAction === actionKey
                                ? "Updating..."
                                : "Approve"}
                            </button>

                            <button
                              className="reject-button"
                              disabled={updatingAction === actionKey}
                              onClick={() =>
                                handleReview(request.id, index, "reject")
                              }
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              <div className="request-date">
                Received:{" "}
                {new Date(request.created_at).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default GuestRequests;
