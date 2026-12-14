
import api from "./api";

export const getRooms = async () => {
  const response = await api.get("/rooms/");
  return response.data;
};

export const checkoutRoom = async (roomId) => {
  const response = await api.post(`/rooms/${roomId}/checkout`);
  return response.data;
};
