import { useState } from "react";
import Modal from "../common/Modal";
import Input from "../common/Input";
import Button from "../common/Button";
import ErrorMessage from "../common/ErrorMessage";

const TRANSACTION_TYPES = ["CREDIT", "DEBIT", "EXPENSE", "INCOME"];

const TransactionForm = ({
    isOpen,
    onClose,
    onSubmit,
    transaction,
    accounts,
    categories,
    subCategories,
}) => {
    const [formData, setFormData] = useState({
        transactionType:
            transaction?.transactionType ?? transaction?.type ?? "EXPENSE",
        timestamp:
            transaction?.timestamp ?? transaction?.date ?? "",
        amount: String(transaction?.amount ?? ""),
        accountId: String(
            transaction?.accountId ?? accounts[0]?.id ?? accounts[0]?.accountId ?? ""
        ),
        categoryId: String(transaction?.categoryId ?? ""),
        subCategoryId: String(transaction?.subCategoryId ?? ""),
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
            ...(name === "categoryId" ? { subCategoryId: "" } : {}),
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const selectedAccount = accounts.find(
            (account) =>
                String(account.id ?? account.accountId ?? "") ===
                String(formData.accountId)
        );
        const rawCurrencyId = selectedAccount?.currencyId;
        const currencyId = Number(rawCurrencyId);

        if (
            rawCurrencyId === undefined ||
            rawCurrencyId === null ||
            rawCurrencyId === "" ||
            !Number.isFinite(currencyId)
        ) {
            setError("The selected account does not have a valid currency.");
            return;
        }

        setLoading(true);
        setError("");

        const payload = {
            transactionType: formData.transactionType,
            timestamp: formData.timestamp,
            amount: Number(formData.amount),
            accountId: Number(formData.accountId),
            currencyId,
            categoryId: formData.categoryId
                ? Number(formData.categoryId)
                : null,
            subCategoryId: formData.subCategoryId
                ? Number(formData.subCategoryId)
                : null,
        };

        try {
            await onSubmit(payload);
            onClose();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    err.response?.data?.error ||
                    "Failed to save transaction."
            );
        } finally {
            setLoading(false);
        }
    };

    const filteredSubCategories = formData.categoryId
        ? subCategories.filter(
              (subCategory) =>
                  String(
                      subCategory.category?.categoryId ??
                          subCategory.categoryId ??
                          ""
                  ) === String(formData.categoryId)
          )
        : subCategories;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={transaction ? "Edit Transaction" : "Create Transaction"}
        >
            <form onSubmit={handleSubmit}>
                <ErrorMessage message={error} />

                <div className="form-field">
                    <label htmlFor="transaction-type" className="form-label">
                        Transaction Type
                    </label>
                    <select
                        id="transaction-type"
                        name="transactionType"
                        className="form-input"
                        value={formData.transactionType}
                        onChange={handleChange}
                        required
                    >
                        {TRANSACTION_TYPES.map((type) => (
                            <option key={type} value={type}>
                                {type}
                            </option>
                        ))}
                    </select>
                </div>

                <Input
                    label="Date"
                    name="timestamp"
                    type="date"
                    value={formData.timestamp}
                    onChange={handleChange}
                    required
                />

                <Input
                    label="Amount"
                    name="amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={formData.amount}
                    onChange={handleChange}
                    required
                />

                <div className="form-field">
                    <label htmlFor="transaction-account" className="form-label">
                        Account
                    </label>
                    <select
                        id="transaction-account"
                        name="accountId"
                        className="form-input"
                        value={formData.accountId}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select account</option>
                        {accounts.map((account, index) => {
                            const id =
                                account.id ?? account.accountId ?? index;
                            return (
                                <option key={id} value={id}>
                                    {account.name || account.accountName}
                                    {account.currencyCode
                                        ? ` (${account.currencyCode})`
                                        : ""}
                                </option>
                            );
                        })}
                    </select>
                </div>

                <div className="form-field">
                    <label htmlFor="transaction-category" className="form-label">
                        Category
                    </label>
                    <select
                        id="transaction-category"
                        name="categoryId"
                        className="form-input"
                        value={formData.categoryId}
                        onChange={handleChange}
                    >
                        <option value="">No category</option>
                        {categories.map((category, index) => {
                            const id =
                                category.categoryId ?? category.id ?? index;
                            return (
                                <option key={id} value={id}>
                                    {category.categoryName ??
                                        category.name ??
                                        `Category #${id}`}
                                </option>
                            );
                        })}
                    </select>
                </div>

                <div className="form-field">
                    <label
                        htmlFor="transaction-subcategory"
                        className="form-label"
                    >
                        Subcategory
                    </label>
                    <select
                        id="transaction-subcategory"
                        name="subCategoryId"
                        className="form-input"
                        value={formData.subCategoryId}
                        onChange={handleChange}
                    >
                        <option value="">No subcategory</option>
                        {filteredSubCategories.map((subCategory, index) => {
                            const id =
                                subCategory.subCategoryID ??
                                subCategory.id ??
                                index;
                            return (
                                <option key={id} value={id}>
                                    {subCategory.subCategoryName ??
                                        subCategory.name ??
                                        `Subcategory #${id}`}
                                </option>
                            );
                        })}
                    </select>
                </div>

                <div className="modal-actions">
                    <Button type="button" variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" loading={loading}>
                        {transaction ? "Update Transaction" : "Create Transaction"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

export default TransactionForm;
