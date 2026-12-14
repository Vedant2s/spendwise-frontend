import Loader from "../common/Loader";
import { formatCurrency } from "../../utils/currency";

const TotalBalanceCard = ({ data, loading, currency = "USD" }) => {
    const amount = Number(data?.currentBalance);
    const change = Number(data?.percentChangeInBalance);
    const hasAmount = Number.isFinite(amount);
    const hasChange = Number.isFinite(change);
    const changeLabel = hasChange
        ? `${change >= 0 ? "+" : ""}${change.toFixed(2)}%`
        : "—";

    return (
        <div className="card">
            <div className="card-title">Actual Balance</div>

            {loading ? (
                <Loader text="" />
            ) : !data ? (
                <div className="empty-state">
                    No balance data for this period.
                </div>
            ) : (
                <>
                    <div className="big-balance">
                        {formatCurrency(hasAmount ? amount : null, currency)}
                    </div>
                    <p className="balance-meta">
                        Change from previous period:
                        <span
                            className={
                                hasChange && change < 0
                                    ? "text-danger"
                                    : "text-success"
                            }
                        >
                            {" "}
                            {changeLabel}
                        </span>
                    </p>
                </>
            )}
        </div>
    );
};

export default TotalBalanceCard;