import axiosClient from './axiosClient';

export const getCurrencyPreference = async () => {
    const response = await axiosClient.get("/users/me/preferences");
    return response.data;
};

export const setCurrencyPreference = async (data) => {
    const response = await axiosClient.patch("/users/me/preferences", data);
    return response.data;
};