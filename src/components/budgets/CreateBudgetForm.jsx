import { useEffect, useState } from "react";
import { getAccounts } from "../../api/accountApi";
import { createBudget, updateBudget } from "../../api/budgetApi";
import { getCategories } from "../../api/categoryApi";
import Input from "../common/Input";
import Button from "../common/Button";
import ErrorMessage from "../common/ErrorMessage";

const normalizeCategories = (data) => {
    const list = Array.isArray(data)
        ? data
        : data?.categories || data?.content || [];

    return list
        .map((item) => {
            const id = item?.categoryId ?? item?.id;
            const name = item?.name ?? item?.categoryName ?? item?.title;
            if (id === undefined || id === null) return null;
            return { id: Number(id), name: name || `Category #${id}` };
        })
        .filter(Boolean);
};

const CreateBudgetForm = ({ onCreated, budget, onSaved }) => {
    const [accounts, setAccounts] = useState([]);
    const [loadingAccounts, setLoadingAccounts] = useState(true);
    const [categories, setCategories] = useState([]);
    const [formData, setFormData] = useState({
        accountId: String(
            budget?.accountId ?? budget?.account?.id ?? budget?.account?.accountId ?? ""
        ),
        categoryId: String(
            budget?.categoryId ??
                budget?.category?.categoryId ??
                budget?.category?.id ??
                ""
        ),
        name: budget?.name ?? "",
        maxAllotedBudget: String(
            budget?.maxAllotedBudget ??
                budget?.amount ??
                budget?.limitAmount ??
                ""
        ),
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        let active = true;

        const loadOptions = async () => {
            setLoadingAccounts(true);

            const [accountsRes, categoriesRes] = await Promise.allSettled([
                getAccounts(),
                getCategories(),
            ]);

            if (!active) return;

            if (accountsRes.status === "fulfilled") {
                const accountList = Array.isArray(accountsRes.value)
                    ? accountsRes.value
                    : [];
                setAccounts(accountList);

                if (accountList.length > 0) {
                    setFormData((prev) => ({
                        ...prev,
                        accountId: prev.accountId || String(accountList[0].id),
                    }));
                }
            } else {
                setError("Failed to load accounts.");
            }

            setLoadingAccounts(false);

            if (categoriesRes.status === "fulfilled") {
                const normalized = normalizeCategories(categoriesRes.value);
                setCategories(normalized);

                if (normalized.length > 0) {
                    setFormData((prev) => ({
                        ...prev,
                        categoryId: prev.categoryId || String(normalized[0].id),
                    }));
                }
            }
        };

        loadOptions();
        return () => {
            active = false;
        };
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setSuccess("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");

        const accountId = Number(formData.accountId);
        const categoryId = Number(formData.categoryId);
        const maxAllotedBudget = Number(formData.maxAllotedBudget);

        if (!formData.accountId || !Number.isFinite(accountId)) {
            setError("Please select an account.");
            return;
        }

        if (!formData.categoryId || !Number.isFinite(categoryId)) {
            setError("Please select or enter a valid category.");
            return;
        }

        setLoading(true);

        const payload = {
            accountId,
            categoryId,
            name: formData.name.trim(),
            maxAllotedBudget,
        };

        try {
            const selectedAccount = accounts.find((acc) => acc.id === accountId);
            const selectedCategory = categories.find((cat) => cat.id === categoryId);

            if (budget) {
                const budgetId =
                    budget.categoryBudgetId ?? budget.budgetId ?? budget.id;
                const response = await updateBudget(budgetId, payload);
                setSuccess("Budget updated successfully.");
                onSaved?.({
                    ...payload,
                    ...(response && typeof response === "object" ? response : {}),
                    accountName: selectedAccount?.name,
                    categoryName: selectedCategory?.name,
                });
            } else {
                const response = await createBudget(payload);
                setSuccess("Budget created successfully.");
                onCreated?.({
                    ...payload,
                    ...(response && typeof response === "object" ? response : {}),
                    accountName: selectedAccount?.name,
                    categoryName: selectedCategory?.name,
                });

                setFormData((prev) => ({
                    ...prev,
                    name: "",
                    maxAllotedBudget: "",
                }));
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    err.response?.data?.error ||
                    "Failed to create budget."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card">
            <div className="card-title">
                {budget ? "Update Budget" : "Create Budget"}
            </div>

            <form onSubmit={handleSubmit}>
                <ErrorMessage message={error} />

                {success && (
                    <div className="success-banner" role="status">
                        {success}
                    </div>
                )}

                <div className="form-field">
                    <label htmlFor="budget-account" className="form-label">
                        Account
                    </label>
                    <select
                        id="budget-account"
                        name="accountId"
                        className="form-input"
                        value={formData.accountId}
                        onChange={handleChange}
                        disabled={loadingAccounts || accounts.length === 0}
                        required
                    >
                        {loadingAccounts ? (
                            <option value="">Loading accounts...</option>
                        ) : accounts.length === 0 ? (
                            <option value="">No active accounts found</option>
                        ) : (
                            accounts.map((acc) => (
                                <option key={acc.id} value={acc.id}>
                                    {acc.name} ({acc.type}
                                    {acc.accountNumber ? ` • #${acc.accountNumber}` : ""})
                                </option>
                            ))
                        )}
                    </select>
                </div>

                {categories.length > 0 ? (
                    <div className="form-field">
                        <label htmlFor="budget-category" className="form-label">
                            Category
                        </label>
                        <select
                            id="budget-category"
                            name="categoryId"
                            className="form-input"
                            value={formData.categoryId}
                            onChange={handleChange}
                            required
                        >
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                    </div>
                ) : (
                    <Input
                        label="Category ID"
                        name="categoryId"
                        type="number"
                        min="1"
                        placeholder="e.g. 1"
                        value={formData.categoryId}
                        onChange={handleChange}
                        required
                    />
                )}

                <Input
                    label="Budget Name"
                    name="name"
                    type="text"
                    placeholder="e.g. Monthly Groceries"
                    value={formData.name}
                    onChange={handleChange}
                    required
                />

                <Input
                    label="Budget Limit"
                    name="maxAllotedBudget"
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    value={formData.maxAllotedBudget}
                    onChange={handleChange}
                    required
                />

                <Button
                    type="submit"
                    loading={loading}
                    disabled={loadingAccounts || accounts.length === 0}
                >
                    {budget ? "Update Budget" : "Create Budget"}
                </Button>
            </form>
        </div>
    );
};

export default CreateBudgetForm;