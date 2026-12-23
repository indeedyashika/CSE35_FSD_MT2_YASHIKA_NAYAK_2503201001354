import { useEffect, useState } from "react";
import { getProductById } from "../api.js";

export default function ProductModal({
  productId,
  onClose,
  onAddToCart,
  isAdding,
  justAdded = false,
  quantityInCart = 0,
}) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!productId) return undefined;

    const controller = new AbortController();
    setLoading(true);
    setError("");
    setProduct(null);
    setQuantity(1);

    getProductById(productId, { signal: controller.signal })
      .then((data) => {
        setProduct(data);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err.message || "Failed to load product details.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [productId]);

  useEffect(() => {
    if (!productId) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [productId, onClose]);

  if (!productId) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Product details"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close product details"
        >
          &times;
        </button>

        {loading ? (
          <div className="modal-state">
            <span className="spinner spinner-lg" aria-hidden="true" />
            <p>Loading product details...</p>
          </div>
        ) : error ? (
          <div className="modal-state">
            <p className="modal-error-text">{error}</p>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        ) : product ? (
          <div className="modal-content">
            <div className="modal-image-wrap">
              <img
                src={product.images?.[0] || product.thumbnail}
                alt={product.title}
                className="modal-image"
              />
            </div>

            <div className="modal-details">
              <div className="modal-badges">
                {product.category && (
                  <span className="modal-badge">{product.category}</span>
                )}
                {product.brand && (
                  <span className="modal-badge modal-badge-neutral">
                    {product.brand}
                  </span>
                )}
              </div>

              <h2 className="modal-title">{product.title}</h2>

              <div className="modal-price-row">
                <span className="modal-price">
                  ${Number(product.price).toFixed(2)}
                </span>
                {product.rating !== undefined && (
                  <span className="product-rating">
                    <span className="rating-star" aria-hidden="true">
                      &#9733;
                    </span>
                    {Number(product.rating).toFixed(1)}
                  </span>
                )}
                {product.stock !== undefined && (
                  <span className="modal-stock">
                    {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
                  </span>
                )}
              </div>

              {product.description && (
                <p className="modal-description">{product.description}</p>
              )}

              <div className="modal-actions">
                <div className="quantity-control" aria-label="Select quantity">
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={isAdding || quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    &minus;
                  </button>
                  <span className="qty-value">{quantity}</span>
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => setQuantity((q) => q + 1)}
                    disabled={isAdding}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className={`btn modal-add-btn ${justAdded ? "btn-added" : "btn-primary"}`}
                  onClick={() => onAddToCart(product.id, quantity)}
                  disabled={isAdding || product.stock === 0}
                >
                  {product.stock === 0 ? (
                    "Out of Stock"
                  ) : isAdding ? (
                    <>
                      <span className="spinner" aria-hidden="true" />
                      Adding...
                    </>
                  ) : justAdded ? (
                    <>&#10003; Added to Cart</>
                  ) : quantityInCart > 0 ? (
                    `Add to Cart (${quantityInCart} in cart)`
                  ) : (
                    "Add to Cart"
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
