import { useCallback, useEffect, useState } from "react";
import CreateBudgetForm from "../components/budgets/CreateBudgetForm";
import { deleteBudget, getBudgets } from "../api/budgetApi";
import ErrorMessage from "../components/common/ErrorMessage";
import Loader from "../components/common/Loader";
import Button from "../components/common/Button";
import Modal from "../components/common/Modal";
import { formatCurrency } from "../utils/currency";

const BudgetPage = () => {
    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingBudget, setEditingBudget] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const fetchBudgets = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const data = await getBudgets();
            setBudgets(
                Array.isArray(data)
                    ? data
                    : Array.isArray(data?.budgets)
                      ? data.budgets
                      : []
            );
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load budgets."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        queueMicrotask(fetchBudgets);
    }, [fetchBudgets]);

    const handleBudgetSaved = () => {
        setEditingBudget(null);
        fetchBudgets();
    };

    const handleDelete = async (budget) => {
        const budgetId =
            budget.categoryBudgetId ?? budget.budgetId ?? budget.id;
        if (!window.confirm("Delete this budget?")) return;

        setDeletingId(budgetId);
        setError("");
        try {
            await deleteBudget(budgetId);
            await fetchBudgets();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    err.response?.data?.error ||
                    "Failed to delete budget."
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div>
            <div className="page-header">
                <p className="page-subtitle">
                    Set spending limits by category and time period
                </p>
            </div>

            <div className="two-col-layout">
                <CreateBudgetForm onCreated={fetchBudgets} />

                <div className="card">
                    <div className="card-title">Budgets</div>

                    <ErrorMessage message={error} onRetry={fetchBudgets} />

                    {loading ? (
                        <Loader text="Loading budgets..." />
                    ) : budgets.length === 0 ? (
                        <div className="empty-state">
                            Created budgets will appear here.
                        </div>
                    ) : (
                        <div className="item-card-list">
                            {budgets.map((budget, index) => (
                                <div
                                    key={
                                        budget.categoryBudgetId ??
                                        budget.budgetId ??
                                        budget.id ??
                                        index
                                    }
                                    className="item-card-row"
                                >
                                    <div>
                                        <div className="item-card-title">
                                            {budget.name ||
                                                budget.categoryName ||
                                                budget.category ||
                                                "Budget"}
                                        </div>
                                        <div className="item-card-meta">
                                            {[
                                                budget.categoryName ||
                                                    budget.category ||
                                                    (budget.categoryId && `Category #${budget.categoryId}`),
                                            ]
                                                .filter(Boolean)
                                                .join(" • ")}
                                        </div>
                                    </div>

                                    <strong>
                                        {formatCurrency(
                                            budget.maxAllotedBudget ??
                                                budget.amount ??
                                                budget.limitAmount ??
                                                0,
                                            budget.currency || "USD"
                                        )}
                                    </strong>

                                    <div className="modal-actions">
                                        <Button
                                            variant="secondary"
                                            onClick={() => setEditingBudget(budget)}
                                        >
                                            Update
                                        </Button>
                                        <Button
                                            variant="danger"
                                            loading={
                                                deletingId ===
                                                (budget.categoryBudgetId ??
                                                    budget.budgetId ??
                                                    budget.id)
                                            }
                                            onClick={() => handleDelete(budget)}
                                        >
                                            Delete
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <Modal
                isOpen={Boolean(editingBudget)}
                onClose={() => setEditingBudget(null)}
                title="Update Budget"
            >
                {editingBudget && (
                    <CreateBudgetForm
                        key={
                            editingBudget.categoryBudgetId ??
                            editingBudget.budgetId ??
                            editingBudget.id
                        }
                        budget={editingBudget}
                        onSaved={handleBudgetSaved}
                    />
                )}
            </Modal>
        </div>
    );
};

export default BudgetPage;