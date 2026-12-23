export default function ProductCard({
  product,
  onAddToCart,
  onViewProduct,
  isAdding,
  justAdded = false,
  quantityInCart = 0,
}) {
  const formattedPrice = Number(product.price).toFixed(2);
  const formattedRating =
    product.rating !== undefined ? Number(product.rating).toFixed(1) : "N/A";

  return (
    <article className="product-card">
      <button
        type="button"
        className="product-image-wrap product-image-trigger"
        onClick={() => onViewProduct?.(product.id)}
        aria-label={`View details for ${product.title}`}
      >
        <img
          src={product.thumbnail}
          alt={product.title}
          className="product-image"
          loading="lazy"
        />
        {product.category && (
          <span className="product-category">{product.category}</span>
        )}
      </button>

      <div className="product-body">
        <h3 className="product-title" title={product.title}>
          <button
            type="button"
            className="product-title-trigger"
            onClick={() => onViewProduct?.(product.id)}
          >
            {product.title}
          </button>
        </h3>

        <div className="product-meta">
          <span className="product-price">${formattedPrice}</span>
          <span
            className="product-rating"
            aria-label={`Rated ${formattedRating} out of 5`}
          >
            <span className="rating-star" aria-hidden="true">
              &#9733;
            </span>
            {formattedRating}
          </span>
        </div>

        <button
          type="button"
          className={`btn add-to-cart-btn ${justAdded ? "btn-added" : "btn-primary"}`}
          onClick={() => onAddToCart(product.id)}
          disabled={isAdding}
        >
          {isAdding ? (
            <>
              <span className="spinner" aria-hidden="true" />
              Adding...
            </>
          ) : justAdded ? (
            <>&#10003; Added to Cart</>
          ) : quantityInCart > 0 ? (
            `Add More (${quantityInCart})`
          ) : (
            "Add to Cart"
          )}
        </button>
      </div>
    </article>
  );
}
