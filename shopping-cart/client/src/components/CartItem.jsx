export default function CartItem({
  item,
  onUpdateQuantity,
  onRemove,
  isUpdating,
}) {
  const unitPrice = Number(item.price).toFixed(2);
  const lineTotal = Number(item.lineTotal ?? item.price * item.quantity).toFixed(2);

  return (
    <article className="cart-item">
      <img
        src={item.thumbnail}
        alt={item.title}
        className="cart-item-image"
      />

      <div className="cart-item-details">
        <h3 className="cart-item-title">{item.title}</h3>
        {item.category && (
          <p className="cart-item-category">{item.category}</p>
        )}
        <p className="cart-item-unit-price">${unitPrice} each</p>
      </div>

      <div className="cart-item-controls">
        <div className="quantity-control" aria-label={`Quantity for ${item.title}`}>
          <button
            type="button"
            className="qty-btn"
            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
            disabled={isUpdating || item.quantity <= 1}
            aria-label="Decrease quantity"
          >
            &minus;
          </button>
          <span className="qty-value">{item.quantity}</span>
          <button
            type="button"
            className="qty-btn"
            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
            disabled={isUpdating}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>

        <p className="cart-item-total">${lineTotal}</p>

        <button
          type="button"
          className="btn btn-danger-ghost remove-btn"
          onClick={() => onRemove(item.id)}
          disabled={isUpdating}
        >
          Remove
        </button>
      </div>
    </article>
  );
}
