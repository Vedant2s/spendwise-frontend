// import { Link } from "react-router-dom";
// import { formatCurrency } from "../../utils/currency";
// import { ROUTES } from "../../utils/constants";

// const AccountCard = ({ account }) => {
//     const id = account.id ?? account.accountId;
//     const name = account.name || account.accountName || "Unnamed Account";
//     const type = account.type || account.accountType || "";
//     const currency = account.currency || account.currencyCode || "USD";
//     const balance = account.balance ?? account.currentBalance ?? 0;

//     return (
//         <Link
//             to={`${ROUTES.ACCOUNTS}/${id}`}
//             state={{ account }}
//             className="card account-card"
//         >
//             <div className="account-card-top">
//                 <div>
//                     <h3 className="account-card-name">{name}</h3>
//                     {type && <div className="account-card-type">{type}</div>}
//                 </div>

//                 <span className="currency-badge">{currency}</span>
//             </div>

//             <div className="account-card-balance">
//                 {formatCurrency(balance, currency)}
//             </div>
//         </Link>
//     );
// };

// export default AccountCard;
import { Link } from "react-router-dom";
import { formatCurrency } from "../../utils/currency";
import { ROUTES } from "../../utils/constants";
import Button from "../common/Button";

const AccountCard = ({ account, onEdit, onDelete, deleting }) => {
  const id = account.id ?? account.accountId;
  const name = account.name || account.accountName || "Unnamed Account";
  const type = account.type || account.accountType || "";
  const accountNumber = account.accountNumber || "";
  const currency = account.currency || account.currencyCode || "USD";
  const balance = account.balance ?? account.currentBalance ?? 0;

  return (
    <div className="card account-card">
      <Link
        to={`${ROUTES.ACCOUNTS}/${id}`}
        state={{ account }}
        className="account-card-link"
      >
        <div className="account-card-top">
          <div>
            <h3 className="account-card-name">{name}</h3>
            {type && <div className="account-card-type">{type}</div>}
            {accountNumber && (
              <div className="account-card-type">#{accountNumber}</div>
            )}
          </div>

          {(account.currency || account.currencyCode) && (
            <span className="currency-badge">{currency}</span>
          )}
        </div>

        <div className="account-card-balance">
          {formatCurrency(balance, currency)}
        </div>
      </Link>

      <div className="modal-actions">
        <Button variant="secondary" onClick={() => onEdit(account)}>
          Update
        </Button>
        <Button
          variant="danger"
          loading={deleting}
          onClick={() => onDelete(account)}
        >
          Delete
        </Button>
      </div>
    </div>
  );
};

export default AccountCard;