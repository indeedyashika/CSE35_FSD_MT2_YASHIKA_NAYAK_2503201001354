import { useEffect, useState } from "react";
import CartItem from "./CartItem.jsx";

export default function Cart({
  items,
  summary,
  loading,
  busyItemId,
  isClearing,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onContinueShopping,
}) {
  const [confirmingClear, setConfirmingClear] = useState(false);

  useEffect(() => {
    if (items.length === 0 && confirmingClear) {
      setConfirmingClear(false);
    }
  }, [items.length, confirmingClear]);

  if (loading) {
    return (
      <section className="empty-state" aria-busy="true">
        <span className="spinner spinner-lg" aria-hidden="true" />
        <h2>Loading your cart...</h2>
        <p>Fetching your saved items from the server.</p>
      </section>
    );
  }

  if (!items.length) {
    return (
      <section className="empty-state">
        <div className="empty-illustration" aria-hidden="true">
          <svg
            width="54"
            height="54"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="8" cy="21" r="1" />
            <circle cx="19" cy="21" r="1" />
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            <path d="M10 10h6" />
          </svg>
        </div>
        <h2>Your cart is empty</h2>
        <p>
          Looks like you haven&apos;t added any products yet. Explore our
          catalog to find something you love.
        </p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onContinueShopping}
        >
          Continue Shopping
        </button>
      </section>
    );
  }

  const subtotal = Number(summary.subtotal || 0).toFixed(2);

  const handleConfirmClear = async () => {
    await onClearCart();
    setConfirmingClear(false);
  };

  return (
    <section className="cart-layout" aria-label="Shopping cart">
      <div className="cart-items-panel">
        <div className="cart-panel-header">
          <h2>Your Cart ({summary.totalUniqueProducts} unique items)</h2>
          {!confirmingClear && (
            <button
              type="button"
              className="btn btn-danger-ghost"
              onClick={() => setConfirmingClear(true)}
              disabled={isClearing}
            >
              Clear Cart
            </button>
          )}
        </div>

        {confirmingClear && (
          <div className="confirm-clear-bar" role="alertdialog" aria-label="Confirm clear cart">
            <span className="confirm-clear-text">
              Remove all {summary.totalItems} item
              {summary.totalItems === 1 ? "" : "s"} from your cart?
            </span>
            <div className="confirm-clear-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmingClear(false)}
                disabled={isClearing}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmClear}
                disabled={isClearing}
              >
                {isClearing ? (
                  <>
                    <span className="spinner" aria-hidden="true" />
                    Clearing...
                  </>
                ) : (
                  "Yes, Clear Cart"
                )}
              </button>
            </div>
          </div>
        )}

        <div className="cart-items-list">
          {items.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onUpdateQuantity={onUpdateQuantity}
              onRemove={onRemoveItem}
              isUpdating={busyItemId === item.id || isClearing}
            />
          ))}
        </div>
      </div>

      <aside className="cart-summary-card">
        <h2>Order Summary</h2>

        <div className="summary-row">
          <span>Unique Products</span>
          <strong>{summary.totalUniqueProducts}</strong>
        </div>

        <div className="summary-row">
          <span>Total Quantity</span>
          <strong>{summary.totalItems}</strong>
        </div>

        <div className="summary-divider" />

        <div className="summary-row summary-total">
          <span>Subtotal</span>
          <strong>${subtotal}</strong>
        </div>

        <button
          type="button"
          className="btn btn-secondary full-width"
          onClick={onContinueShopping}
        >
          Continue Shopping
        </button>
      </aside>
    </section>
  );
}
