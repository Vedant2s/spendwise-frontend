import axiosClient from './axiosClient';

export const createBudget = async (data) => {
    const response = await axiosClient.post("/budget",data);
    return response.data;
};

export const getBudgets = async () => {
    const response = await axiosClient.get("/budget");
    return response.data;
};

export const getBudget = async (categoryBudgetId) => {
    const response = await axiosClient.get(`/budget/${categoryBudgetId}`);
    return response.data;
};

export const updateBudget = async (categoryBudgetId, data) => {
    const response = await axiosClient.patch(
        `/budget/${categoryBudgetId}`,
        data
    );
    return response.data;
};

export const deleteBudget = async (categoryBudgetId) => {
    const response = await axiosClient.delete(
        `/budget/${categoryBudgetId}`
    );
    return response.data;
};