import ProductCard from "./ProductCard.jsx";

export default function ProductList({
  products,
  loading,
  searchQuery,
  onClearSearch,
  onAddToCart,
  onViewProduct,
  addingProductId,
  justAddedProductId,
  cartQuantityMap,
}) {
  if (loading) {
    return (
      <section className="product-grid" aria-busy="true" aria-label="Loading products">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="product-card skeleton-card">
            <div className="skeleton skeleton-image" />
            <div className="product-body">
              <div className="skeleton skeleton-title" />
              <div className="skeleton skeleton-meta" />
              <div className="skeleton skeleton-button" />
            </div>
          </div>
        ))}
      </section>
    );
  }

  if (!products.length) {
    return (
      <section className="empty-state">
        <div className="empty-illustration" aria-hidden="true">
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
            <path d="M8 11h6" />
          </svg>
        </div>
        <h2>No products found</h2>
        <p>
          {searchQuery
            ? `No items matched "${searchQuery}". Try a different keyword.`
            : "There are currently no products available."}
        </p>
        {searchQuery && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClearSearch}
          >
            Reset Search
          </button>
        )}
      </section>
    );
  }

  return (
    <section className="product-grid" aria-label="Product catalog">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
          onViewProduct={onViewProduct}
          isAdding={addingProductId === product.id}
          justAdded={justAddedProductId === product.id}
          quantityInCart={cartQuantityMap[product.id] || 0}
        />
      ))}
    </section>
  );
}
