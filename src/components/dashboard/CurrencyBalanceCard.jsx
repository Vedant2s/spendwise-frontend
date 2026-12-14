import Loader from "../common/Loader";
import { formatCurrency } from "../../utils/currency";

const normalizeCurrencyList = (data) => {
    if (!Array.isArray(data)) return [];

    return data.map((item, index) => ({
        id: item.currencyId ?? item.id ?? index,
        currency: item.currencyCode ?? item.code ?? "USD",
        symbol: item.symbol ?? "",
        balance: Number(item.value ?? 0),
    }));
};

const CurrencyBalanceCard = ({ data, loading }) => {
    const items = normalizeCurrencyList(data);

    return (
        <div className="card">
            <div className="card-title">Balance by Currency</div>

            {loading ? (
                <Loader text="" />
            ) : items.length === 0 ? (
                <div className="empty-state">No currency balances found.</div>
            ) : (
                <ul className="balance-list">
                    {items.map((item) => (
                        <li key={item.id} className="balance-list-item">
                            <span className="balance-list-name">
                                {item.currency}
                                {item.symbol ? ` (${item.symbol})` : ""}
                            </span>
                            <span className="balance-list-amount">
                                {formatCurrency(item.balance, item.currency)}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default CurrencyBalanceCard;