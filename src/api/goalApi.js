import axiosClient from './axiosClient';

export const createGoal = async (data) => {
    const response = await axiosClient.post("/goals", data);
    return response.data;
};
export const getGoals = async () => {
    const response = await axiosClient.get("/goals");
    return response.data;
};

export const getGoal = async (goalId) => {
    const response = await axiosClient.get(`/goals/${goalId}`);
    return response.data;
};

export const updateGoal = async (goalId, data) => {
    const response = await axiosClient.patch(`/goals/${goalId}`, data);
    return response.data;
};

export const deleteGoal = async (goalId) => {
    const response = await axiosClient.delete(`/goals/${goalId}`);
    return response.data;
};