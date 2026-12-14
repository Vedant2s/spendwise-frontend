import { useCallback, useEffect, useState } from "react";
import {
    createSubCategoryBudget,
    deleteSubCategoryBudget,
    getSubCategoryBudgets,
    updateSubCategoryBudget,
} from "../api/subCategoryBudgetApi";
import { getSubCategories } from "../api/subCategoryApi";
import Button from "../components/common/Button";
import ErrorMessage from "../components/common/ErrorMessage";
import Input from "../components/common/Input";
import Loader from "../components/common/Loader";
import { formatCurrency } from "../utils/currency";

const EMPTY_FORM = { subCategoryId: "", maxAllotedBudget: "" };

const normalizeList = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.subCategoryBudgets)) {
        return data.subCategoryBudgets;
    }
    if (Array.isArray(data?.content)) return data.content;
    return [];
};

const SubCategoryBudgetsPage = () => {
    const [budgets, setBudgets] = useState([]);
    const [subCategories, setSubCategories] = useState([]);
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const [budgetData, subCategoryData] = await Promise.all([
                getSubCategoryBudgets(),
                getSubCategories(),
            ]);
            setBudgets(normalizeList(budgetData));
            setSubCategories(normalizeList(subCategoryData));
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Failed to load subcategory budgets."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        queueMicrotask(fetchData);
    }, [fetchData]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");

        const payload = {
            subCategoryId: Number(formData.subCategoryId),
            maxAllotedBudget: Number(formData.maxAllotedBudget),
        };

        try {
            if (editingId) {
                await updateSubCategoryBudget(editingId, payload);
            } else {
                await createSubCategoryBudget(payload);
            }
            setFormData(EMPTY_FORM);
            setEditingId(null);
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Failed to save subcategory budget."
            );
        } finally {
            setSaving(false);
        }
    };

    const editBudget = (budget) => {
        setEditingId(
            budget.subCategoryBudgetID ??
                budget.id ??
                budget.subCategoryBudgetId
        );
        setFormData({
            subCategoryId: String(
                budget.subCategory?.subCategoryID ??
                    budget.subCategoryId ??
                    ""
            ),
            maxAllotedBudget: String(budget.maxAllotedBudget ?? ""),
        });
    };

    const removeBudget = async (budgetId) => {
        if (!window.confirm("Delete this subcategory budget?")) return;
        setError("");
        try {
            await deleteSubCategoryBudget(budgetId);
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Failed to delete subcategory budget."
            );
        }
    };

    return (
        <div>
            <div className="page-header">
                <p className="page-subtitle">
                    Set limits for individual subcategories
                </p>
            </div>

            <ErrorMessage message={error} onRetry={fetchData} />

            {loading ? (
                <Loader fullPage text="Loading subcategory budgets..." />
            ) : (
                <div className="two-col-layout">
                    <div className="card">
                        <div className="card-title">
                            {editingId
                                ? "Edit Subcategory Budget"
                                : "Create Subcategory Budget"}
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-field">
                                <label
                                    htmlFor="budget-subcategory"
                                    className="form-label"
                                >
                                    Subcategory
                                </label>
                                <select
                                    id="budget-subcategory"
                                    className="form-input"
                                    value={formData.subCategoryId}
                                    onChange={(event) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            subCategoryId: event.target.value,
                                        }))
                                    }
                                    required
                                >
                                    <option value="">
                                        Select subcategory
                                    </option>
                                    {subCategories.map((subCategory) => (
                                        <option
                                            key={
                                                subCategory.subCategoryID ??
                                                subCategory.id
                                            }
                                            value={
                                                subCategory.subCategoryID ??
                                                subCategory.id
                                            }
                                        >
                                            {subCategory.subCategoryName ??
                                                subCategory.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <Input
                                label="Maximum Budget"
                                name="maxAllotedBudget"
                                type="number"
                                step="0.01"
                                min="0.01"
                                value={formData.maxAllotedBudget}
                                onChange={(event) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        maxAllotedBudget: event.target.value,
                                    }))
                                }
                                required
                            />
                            <Button type="submit" loading={saving}>
                                {editingId
                                    ? "Update Budget"
                                    : "Create Budget"}
                            </Button>
                        </form>
                    </div>

                    <div className="card">
                        <div className="card-title">
                            Subcategory Budgets
                        </div>
                        {budgets.length === 0 ? (
                            <div className="empty-state">
                                No subcategory budgets have been created.
                            </div>
                        ) : (
                            <div className="item-card-list">
                                {budgets.map((budget, index) => {
                                    const budgetId =
                                        budget.subCategoryBudgetID ??
                                        budget.id ??
                                        budget.subCategoryBudgetId;
                                    return (
                                        <div
                                            key={budgetId ?? index}
                                            className="item-card-row"
                                        >
                                            <div>
                                                <div className="item-card-title">
                                                    {budget.subCategory
                                                        ?.subCategoryName ||
                                                        budget.subCategoryName ||
                                                        `Subcategory #${budget.subCategoryId}`}
                                                </div>
                                                <div className="item-card-meta">
                                                    {formatCurrency(
                                                        budget.maxAllotedBudget ??
                                                            0,
                                                        "USD"
                                                    )}
                                                </div>
                                            </div>
                                            <div
                                                style={{
                                                    display: "flex",
                                                    gap: "0.5rem",
                                                }}
                                            >
                                                <Button
                                                    variant="secondary"
                                                    onClick={() =>
                                                        editBudget(budget)
                                                    }
                                                >
                                                    Edit
                                                </Button>
                                                <Button
                                                    variant="danger"
                                                    onClick={() =>
                                                        removeBudget(budgetId)
                                                    }
                                                >
                                                    Delete
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SubCategoryBudgetsPage;
