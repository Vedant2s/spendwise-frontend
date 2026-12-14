import axiosClient from "./axiosClient";

export const getCategories = async () => {
    const response = await axiosClient.get("/categories");
    return response.data;
};

export const createCategory = async (data) => {
    const response = await axiosClient.post("/categories", data);
    return response.data;
};

export const getCategory = async (categoryId) => {
    const response = await axiosClient.get(`/categories/${categoryId}`);
    return response.data;
};

export const updateCategory = async (categoryId, data) => {
    const response = await axiosClient.patch(
        `/categories/${categoryId}`,
        data
    );
    return response.data;
};

export const deleteCategory = async (categoryId) => {
    const response = await axiosClient.delete(`/categories/${categoryId}`);
    return response.data;
};
