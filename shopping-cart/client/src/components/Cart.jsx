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
  if (loading) {
    return (
      <section className="empty-state" aria-busy="true">
        <h2>Loading your cart...</h2>
      </section>
    );
  }

  if (!items.length) {
    return (
      <section className="empty-state">
        <h2>Your cart is empty</h2>
        <p>Browse the catalog and add products to see them here.</p>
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

  return (
    <section className="cart-layout" aria-label="Shopping cart">
      <div className="cart-items-panel">
        <div className="cart-panel-header">
          <h2>Your Cart ({summary.totalUniqueProducts} unique items)</h2>
          <button
            type="button"
            className="btn btn-danger-ghost"
            onClick={onClearCart}
            disabled={isClearing}
          >
            {isClearing ? "Clearing..." : "Clear Cart"}
          </button>
        </div>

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
