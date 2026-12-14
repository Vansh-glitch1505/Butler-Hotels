
import { useEffect, useState } from "react";
import { Hotel, CheckCircle2 } from "lucide-react";

import { getRooms } from "../services/roomService";
import { createGuestRequest } from "../services/guestRequestService";

function GuestPortal() {
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState("");
  const [guestMessage, setGuestMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const data = await getRooms();
        setRooms(data);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          "Unable to load room information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedRoom || !guestMessage.trim()) {
      setError("Please select your room and enter your request.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      await createGuestRequest(selectedRoom, guestMessage.trim());

      setGuestMessage("");
      setSubmitted(true);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Your request could not be submitted. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="guest-portal">
      <header className="guest-portal-header">
        <div className="guest-brand">
          <div className="guest-brand-icon">
            <Hotel size={22} />
          </div>
          <span>butler.</span>
        </div>
      </header>

      <main className="guest-portal-main">
        <div className="guest-welcome">
          <div className="guest-welcome-icon">
            <Hotel size={25} />
          </div>

          <p className="guest-eyebrow">BUTLER GUEST SERVICES</p>

          <h1>How can we help you?</h1>

          <p>
            Let us know what you need. Our hotel team will take care of it.
          </p>
        </div>

        {submitted ? (
          <div className="guest-success-card">
            <CheckCircle2 size={48} />

            <h2>Request received!</h2>

            <p>
              Thank you. Your request has been sent to our hotel team.
            </p>

            <button
              onClick={() => setSubmitted(false)}
              className="guest-submit-button"
            >
              Submit another request
            </button>
          </div>
        ) : (
          <div className="guest-form-card">
            <h2>Submit a request</h2>

            <p className="guest-form-description">
              Tell us what you need in your own words.
            </p>

            {loading ? (
              <p className="guest-loading">
                Loading room information...
              </p>
            ) : (
              <form onSubmit={handleSubmit}>
                <label htmlFor="guest-portal-room">
                  Your room number
                </label>

                <select
                  id="guest-portal-room"
                  value={selectedRoom}
                  onChange={(e) => setSelectedRoom(e.target.value)}
                  required
                >
                  <option value="">Select your room</option>

                  {rooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      Room {room.room_number}
                    </option>
                  ))}
                </select>

                <label htmlFor="guest-portal-message">
                  How can we assist you?
                </label>

                <textarea
                  id="guest-portal-message"
                  rows="5"
                  placeholder="For example: Could you please send two extra towels to my room?"
                  value={guestMessage}
                  onChange={(e) => setGuestMessage(e.target.value)}
                  required
                />

                {error && (
                  <div className="guest-error">{error}</div>
                )}

                <button
                  type="submit"
                  className="guest-submit-button"
                  disabled={submitting || loading}
                >
                  {submitting ? "Sending request..." : "Send Request"}
                </button>
              </form>
            )}

            {error && loading && (
              <div className="guest-error">{error}</div>
            )}
          </div>
        )}

        <p className="guest-footer">
          Your comfort is our priority.
        </p>
      </main>
    </div>
  );
}

export default GuestPortal;
