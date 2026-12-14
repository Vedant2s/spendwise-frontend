import axiosClient from "./axiosClient";

export const getSubCategoryBudgets = async () => {
    const response = await axiosClient.get("/sub-category-budgets");
    return response.data;
};

export const createSubCategoryBudget = async (data) => {
    const response = await axiosClient.post("/sub-category-budgets", data);
    return response.data;
};

export const getSubCategoryBudget = async (subCategoryBudgetId) => {
    const response = await axiosClient.get(
        `/sub-category-budgets/${subCategoryBudgetId}`
    );
    return response.data;
};

export const updateSubCategoryBudget = async (
    subCategoryBudgetId,
    data
) => {
    const response = await axiosClient.patch(
        `/sub-category-budgets/${subCategoryBudgetId}`,
        data
    );
    return response.data;
};

export const deleteSubCategoryBudget = async (subCategoryBudgetId) => {
    const response = await axiosClient.delete(
        `/sub-category-budgets/${subCategoryBudgetId}`
    );
    return response.data;
};
