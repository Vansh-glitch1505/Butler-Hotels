
import api from "./api";

export const getTasks = async () => {
  const response = await api.get("/tasks/");
  return response.data;
};

export const assignTask = async (taskId, cleanerName) => {
  const response = await api.patch(`/tasks/${taskId}/assign`, {
    assigned_cleaner: cleanerName,
  });

  return response.data;
};

export const completeTask = async (taskId) => {
  const response = await api.patch(`/tasks/${taskId}/complete`);
  return response.data;
};
