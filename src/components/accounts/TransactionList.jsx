import Loader from "../common/Loader";
import Button from "../common/Button";
import { formatCurrency } from "../../utils/currency";
import { formatDate } from "../../utils/date";

const TransactionList = ({
    transactions,
    loading,
    fallbackCurrency = "USD",
    title = "Recent Transactions",
    onEdit,
    onDelete,
    deletingId,
}) => {
    const list = Array.isArray(transactions)
        ? transactions
        : transactions?.records || transactions?.content || [];

    return (
        <div className="card">
            <div className="card-title">{title}</div>

            {loading ? (
                <Loader text="Loading transactions..." />
            ) : list.length === 0 ? (
                <div className="empty-state">
                    No transactions found for this period.
                </div>
            ) : (
                <ul className="transaction-list">
                    {list.map((tx, index) => {
                        const id = tx.id ?? tx.transactionId ?? index;
                        const title =
                            tx.description ||
                            tx.title ||
                            tx.note ||
                            tx.category ||
                            "Transaction";
                        const category = tx.category || tx.categoryName || "";
                        const date = formatDate(
                            tx.timestamp ??
                                tx.date ??
                                tx.transactionDate ??
                                tx.createdAt
                        );
                        const currency =
                            tx.currency ||
                            tx.currencyCode ||
                            tx.currCode ||
                            fallbackCurrency;
                        const rawAmount = Number(tx.amount ?? 0);
                        const transactionType =
                            tx.transactionType ?? tx.type ?? "";
                        const isIncome =
                            transactionType.toUpperCase() === "INCOME" ||
                            transactionType.toUpperCase() === "CREDIT";
                        const displayAmount = Math.abs(rawAmount);

                        return (
                            <li key={id} className="transaction-item">
                                <div className="transaction-info">
                                    <span className="transaction-title">
                                        {title}
                                    </span>
                                    <span className="transaction-meta">
                                        {[category, date]
                                            .filter(Boolean)
                                            .join(" • ")}
                                    </span>
                                </div>

                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "0.75rem",
                                    }}
                                >
                                    <span
                                        className={`transaction-amount ${
                                            isIncome
                                                ? "text-success"
                                                : "text-danger"
                                        }`}
                                    >
                                        {isIncome ? "+" : "-"}
                                        {formatCurrency(displayAmount, currency)}
                                    </span>
                                    {(onEdit || onDelete) && (
                                        <div
                                            style={{
                                                display: "flex",
                                                gap: "0.35rem",
                                            }}
                                        >
                                            {onEdit && (
                                                <Button
                                                    variant="secondary"
                                                    onClick={() => onEdit(tx)}
                                                >
                                                    Edit
                                                </Button>
                                            )}
                                            {onDelete && (
                                                <Button
                                                    variant="danger"
                                                    loading={
                                                        String(deletingId) ===
                                                        String(id)
                                                    }
                                                    onClick={() => onDelete(id)}
                                                >
                                                    Delete
                                                </Button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
};

export default TransactionList;