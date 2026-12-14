import { useCallback, useEffect, useState } from "react";
import CreateBudgetForm from "../components/budgets/CreateBudgetForm";
import { getBudgets } from "../api/budgetApi";
import ErrorMessage from "../components/common/ErrorMessage";
import Loader from "../components/common/Loader";
import { formatCurrency } from "../utils/currency";

const BudgetPage = () => {
    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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
                                    key={budget.id ?? budget.budgetId ?? index}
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
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BudgetPage;