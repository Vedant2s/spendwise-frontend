import axiosClient from "./axiosClient";

export const getTransactions = async () => {
    const response = await axiosClient.get("/transactions");
    return response.data;
};

export const createTransaction = async (data) => {
    const response = await axiosClient.post("/transactions", data);
    return response.data;
};

export const getTransaction = async (transactionId) => {
    const response = await axiosClient.get(
        `/transactions/${transactionId}`
    );
    return response.data;
};

export const updateTransaction = async (transactionId, data) => {
    const response = await axiosClient.patch(
        `/transactions/${transactionId}`,
        data
    );
    return response.data;
};

export const deleteTransaction = async (transactionId) => {
    const response = await axiosClient.delete(
        `/transactions/${transactionId}`
    );
    return response.data;
};
