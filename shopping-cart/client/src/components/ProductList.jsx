import ProductCard from "./ProductCard.jsx";

export default function ProductList({
  products,
  loading,
  searchQuery,
  onClearSearch,
  onAddToCart,
  addingProductId,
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
          isAdding={addingProductId === product.id}
          quantityInCart={cartQuantityMap[product.id] || 0}
        />
      ))}
    </section>
  );
}
