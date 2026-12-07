import { useEffect, useState } from "react";
import { getAvailableCurrencies } from "../api/currencyApi";
import { setCurrencyPreference } from "../api/userApi";
import Button from "../components/common/Button";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";

const normalizeCurrencies = (data) => {
    if (!Array.isArray(data)) return [];

    return data
        .map((item) => {
            if (!item || typeof item !== "object") return null;

            const currencyId = item.currencyId ?? item.id;
            const currencyCode =
                item.currencyCode || item.code || item.currency || item.name;

            if (currencyId === undefined || currencyId === null || !currencyCode) {
                return null;
            }

            return {
                currencyId: Number(currencyId),
                currencyCode,
                symbol: item.symbol || "",
            };
        })
        .filter(Boolean);
};

const SettingsPage = () => {
    const [currencies, setCurrencies] = useState([]);
    const [selectedCurrencyId, setSelectedCurrencyId] = useState("");
    const [loadingCurrencies, setLoadingCurrencies] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        let active = true;

        const fetchCurrencies = async () => {
            setLoadingCurrencies(true);
            setError("");
            try {
                const data = await getAvailableCurrencies();
                if (!active) return;

                const normalized = normalizeCurrencies(data);
                setCurrencies(normalized);

                if (normalized.length > 0) {
                    setSelectedCurrencyId(String(normalized[0].currencyId));
                } else {
                    setError(
                        "Currencies returned by the server are missing currencyId."
                    );
                }
            } catch (err) {
                if (active) {
                    setError(
                        err.response?.data?.message ||
                            "Failed to load available currencies."
                    );
                }
            } finally {
                if (active) setLoadingCurrencies(false);
            }
        };

        fetchCurrencies();
        return () => {
            active = false;
        };
    }, []);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");

        const parsedId = Number(selectedCurrencyId);
        if (!selectedCurrencyId || !Number.isFinite(parsedId)) {
            setError("Please select a valid currency.");
            return;
        }

        setSaving(true);
        try {
            const updated = await setCurrencyPreference({
                currencyId: parsedId,
            });

            const matched = currencies.find((c) => c.currencyId === parsedId);
            const code = updated?.currencyCode || matched?.currencyCode || "";
            const symbol = updated?.symbol ?? matched?.symbol ?? "";
            const label = code
                ? `${code}${symbol ? ` (${symbol})` : ""}`
                : `#${parsedId}`;

            setSuccess(`Preferred currency updated to ${label}.`);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    err.response?.data?.error ||
                    "Failed to update preferences."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div>
            <div className="page-header">
                <p className="page-subtitle">
                    Configure your default SpendWise currency and account preferences
                </p>
            </div>

            <div className="card settings-card">
                <div className="card-title">Currency Preference</div>

                {loadingCurrencies ? (
                    <Loader text="Loading currencies..." />
                ) : (
                    <form onSubmit={handleSubmit}>
                        <ErrorMessage message={error} />

                        {success && (
                            <div className="success-banner" role="status">
                                {success}
                            </div>
                        )}

                        <div className="form-field">
                            <label htmlFor="preferred-currency" className="form-label">
                                Default Currency
                            </label>
                            <select
                                id="preferred-currency"
                                className="form-input"
                                value={selectedCurrencyId}
                                disabled={currencies.length === 0}
                                onChange={(e) => {
                                    setSelectedCurrencyId(e.target.value);
                                    setSuccess("");
                                }}
                            >
                                {currencies.map((cur) => (
                                    <option key={cur.currencyId} value={cur.currencyId}>
                                        {cur.symbol
                                            ? `${cur.currencyCode} (${cur.symbol})`
                                            : cur.currencyCode}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <Button
                            type="submit"
                            loading={saving}
                            disabled={currencies.length === 0}
                        >
                            Save Preference
                        </Button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default SettingsPage;