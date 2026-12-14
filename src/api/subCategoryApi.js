import axiosClient from "./axiosClient";

export const getSubCategories = async () => {
    const response = await axiosClient.get("/subcategories");
    return response.data;
};

export const createSubCategory = async (data) => {
    const response = await axiosClient.post("/subcategories", data);
    return response.data;
};

export const getSubCategory = async (subCategoryId) => {
    const response = await axiosClient.get(
        `/subcategories/${subCategoryId}`
    );
    return response.data;
};

export const updateSubCategory = async (subCategoryId, data) => {
    const response = await axiosClient.patch(
        `/subcategories/${subCategoryId}`,
        data
    );
    return response.data;
};

export const deleteSubCategory = async (subCategoryId) => {
    const response = await axiosClient.delete(
        `/subcategories/${subCategoryId}`
    );
    return response.data;
};
