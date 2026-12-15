import { useCallback, useEffect, useState } from "react";
import { getAccounts } from "../api/accountApi";
import { getCategories } from "../api/categoryApi";
import { getSubCategories } from "../api/subCategoryApi";
import {
    createTransaction,
    deleteTransaction,
    getTransactions,
    updateTransaction,
} from "../api/transactionApi";
import Button from "../components/common/Button";
import ErrorMessage from "../components/common/ErrorMessage";
import TransactionList from "../components/accounts/TransactionList";
import TransactionForm from "../components/accounts/TransactionForm";

const normalizeTransactions = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.records)) return data.records;
    if (Array.isArray(data?.content)) return data.content;
    if (Array.isArray(data?.transactions)) return data.transactions;
    return [];
};

const normalizeAccounts = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.accounts)) return data.accounts;
    if (Array.isArray(data?.records)) return data.records;
    if (Array.isArray(data?.content)) return data.content;
    return [];
};

const TransactionsPage = () => {
    const [transactions, setTransactions] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [subCategories, setSubCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const [
                transactionResult,
                accountResult,
                categoryResult,
                subCategoryResult,
            ] =
                await Promise.allSettled([
                    getTransactions(),
                    getAccounts(),
                    getCategories(),
                    getSubCategories(),
                ]);

            if (transactionResult.status === "fulfilled") {
                setTransactions(normalizeTransactions(transactionResult.value));
            }
            if (accountResult.status === "fulfilled") {
                setAccounts(normalizeAccounts(accountResult.value));
            }
            if (categoryResult.status === "fulfilled") {
                setCategories(normalizeTransactions(categoryResult.value));
            }
            if (subCategoryResult.status === "fulfilled") {
                setSubCategories(normalizeTransactions(subCategoryResult.value));
            }

            const failedResult = [
                transactionResult,
                accountResult,
                categoryResult,
                subCategoryResult,
            ].find((result) => result.status === "rejected");

            if (failedResult) {
                setError(
                    failedResult.reason?.response?.data?.message ||
                        "Failed to load transactions."
                );
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Failed to load transactions."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        queueMicrotask(fetchData);
    }, [fetchData]);

    const handleSave = async (payload) => {
        if (editingTransaction) {
            await updateTransaction(
                editingTransaction.transactionId,
                payload
            );
        } else {
            await createTransaction(payload);
        }
        await fetchData();
    };

    const handleDelete = async (transactionId) => {
        if (!window.confirm("Delete this transaction?")) return;

        setDeletingId(transactionId);
        setError("");
        try {
            await deleteTransaction(transactionId);
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Failed to delete transaction."
            );
        } finally {
            setDeletingId(null);
        }
    };

    const openCreateForm = () => {
        setEditingTransaction(null);
        setIsFormOpen(true);
    };

    const openEditForm = (transaction) => {
        setEditingTransaction(transaction);
        setIsFormOpen(true);
    };

    return (
        <div>
            <div className="page-header">
                <p className="page-subtitle">
                    Create, review, edit, and delete transactions
                </p>
                <Button onClick={openCreateForm}>+ New Transaction</Button>
            </div>

            <ErrorMessage message={error} onRetry={fetchData} />

            <TransactionList
                transactions={transactions}
                loading={loading}
                fallbackCurrency="USD"
                title="Transactions"
                onEdit={openEditForm}
                onDelete={handleDelete}
                deletingId={deletingId}
                accounts={accounts}
            />

            <TransactionForm
                key={
                    editingTransaction?.transactionId ??
                    editingTransaction?.id ??
                    "new"
                }
                isOpen={isFormOpen}
                onClose={() => {
                    setIsFormOpen(false);
                    setEditingTransaction(null);
                }}
                onSubmit={handleSave}
                transaction={editingTransaction}
                accounts={accounts}
                categories={categories}
                subCategories={subCategories}
            />
        </div>
    );
};

export default TransactionsPage;
