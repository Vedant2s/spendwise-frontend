import { useCallback, useEffect, useState } from "react";
import { deleteAccount, getAccounts } from "../api/accountApi";
import Button from "../components/common/Button";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import AccountCard from "../components/accounts/AccountCard";
import CreateAccountModal from "../components/accounts/CreateAccountModal";

const AccountsPage = () => {
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAccount, setEditingAccount] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const fetchAccounts = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await getAccounts();
            setAccounts(Array.isArray(data) ? data : data?.accounts || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Failed to load your accounts."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        queueMicrotask(fetchAccounts);
    }, [fetchAccounts]);

    const openCreateModal = () => {
        setEditingAccount(null);
        setIsModalOpen(true);
    };

    const handleDelete = async (account) => {
        const accountId = account.id ?? account.accountId;
        if (!window.confirm("Delete this account?")) return;

        setDeletingId(accountId);
        setError("");
        try {
            await deleteAccount(accountId);
            await fetchAccounts();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    err.response?.data?.error ||
                    "Failed to delete account."
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div>
            <div className="page-header">
                <p className="page-subtitle">
                    Manage your wallets and bank accounts
                </p>

                <Button onClick={openCreateModal}>
                    + New Account
                </Button>
            </div>

            <ErrorMessage message={error} onRetry={fetchAccounts} />

            {loading ? (
                <Loader fullPage text="Loading accounts..." />
            ) : accounts.length === 0 ? (
                <div className="card empty-state">
                    <p style={{ marginBottom: "1rem" }}>
                        You don&apos;t have any accounts yet.
                    </p>
                    <Button onClick={openCreateModal}>
                        Create your first account
                    </Button>
                </div>
            ) : (
                <div className="accounts-grid">
                    {accounts.map((account, index) => (
                        <AccountCard
                            key={account.id ?? account.accountId ?? index}
                            account={account}
                            onEdit={(selectedAccount) => {
                                setEditingAccount(selectedAccount);
                                setIsModalOpen(true);
                            }}
                            onDelete={handleDelete}
                            deleting={
                                deletingId ===
                                (account.id ?? account.accountId)
                            }
                        />
                    ))}
                </div>
            )}

            <CreateAccountModal
                key={editingAccount?.id ?? editingAccount?.accountId ?? "new"}
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setEditingAccount(null);
                }}
                onCreated={fetchAccounts}
                account={editingAccount}
            />
        </div>
    );
};

export default AccountsPage;