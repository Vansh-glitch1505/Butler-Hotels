
import api from "./api";

export const getGuestRequests = async () => {
  const response = await api.get("/guest-requests/");
  return response.data;
};

export const getPendingGuestRequests = async () => {
  const response = await api.get("/guest-requests/pending");
  return response.data;
};

export const createGuestRequest = async (roomId, message) => {
  const response = await api.post("/guest-requests/", {
    room_id: Number(roomId),
    original_request: message,
  });

  return response.data;
};

export const approveGuestAction = async (requestId, actionIndex) => {
  const response = await api.patch(
    `/guest-requests/${requestId}/actions/${actionIndex}/approve`
  );

  return response.data;
};

export const rejectGuestAction = async (requestId, actionIndex) => {
  const response = await api.patch(
    `/guest-requests/${requestId}/actions/${actionIndex}/reject`
  );

  return response.data;
};
