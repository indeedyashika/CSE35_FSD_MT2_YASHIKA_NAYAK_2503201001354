import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  addToCart,
  clearCart,
  getCart,
  getCartSummary,
  getProducts,
  removeCartItem,
  searchProducts,
  updateCartItem,
} from "./api.js";
import Header from "./components/Header.jsx";
import SearchBar from "./components/SearchBar.jsx";
import ProductList from "./components/ProductList.jsx";
import ProductModal from "./components/ProductModal.jsx";
import Cart from "./components/Cart.jsx";

const EMPTY_SUMMARY = {
  totalItems: 0,
  totalUniqueProducts: 0,
  subtotal: 0,
};

export default function App() {
  const [activeView, setActiveView] = useState("shop");
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [selectedProductId, setSelectedProductId] = useState(null);

  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState(EMPTY_SUMMARY);
  const [cartLoading, setCartLoading] = useState(true);

  const [addingProductId, setAddingProductId] = useState(null);
  const [justAddedProductId, setJustAddedProductId] = useState(null);
  const [busyCartItemId, setBusyCartItemId] = useState(null);
  const [isClearingCart, setIsClearingCart] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Ref guards to prevent duplicate mutation requests on rapid clicks
  const inFlightAddRef = useRef(new Set());
  const inFlightCartUpdateRef = useRef(new Set());
  const isClearingRef = useRef(false);

  const showNotice = useCallback((message) => {
    setNotice(message);
  }, []);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(""), 2400);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!justAddedProductId) return undefined;
    const timer = setTimeout(() => setJustAddedProductId(null), 1400);
    return () => clearTimeout(timer);
  }, [justAddedProductId]);

  const fetchProducts = useCallback(async (queryText = "") => {
    setProductsLoading(true);
    setError("");
    try {
      const trimmed = queryText.trim();
      const data = trimmed
        ? await searchProducts(trimmed)
        : await getProducts();
      setProducts(data.products || []);
      setAppliedQuery(trimmed);
    } catch (err) {
      setError(err.message || "Failed to load products.");
    } finally {
      setProductsLoading(false);
    }
  }, []);

  const fetchCartData = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setCartLoading(true);
    }
    try {
      const [cartData, summaryData] = await Promise.all([
        getCart(),
        getCartSummary(),
      ]);
      setCartItems(cartData.items || []);
      setCartSummary(summaryData || EMPTY_SUMMARY);
    } catch (err) {
      setError(err.message || "Failed to load cart.");
    } finally {
      if (!silent) {
        setCartLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchCartData();
  }, [fetchProducts, fetchCartData]);

  const handleSearchStart = useCallback(() => {
    setProductsLoading(true);
    setError("");
  }, []);

  const handleSearchResults = useCallback((results, queryApplied) => {
    setProducts(results);
    setAppliedQuery(queryApplied);
    setProductsLoading(false);
  }, []);

  const handleSearchCancel = useCallback(() => {
    setProductsLoading(false);
  }, []);

  const handleSearchError = useCallback((message) => {
    setError(message);
    setProductsLoading(false);
  }, []);

  const handleAddToCart = async (productId, quantity = 1) => {
    if (inFlightAddRef.current.has(productId)) return;
    inFlightAddRef.current.add(productId);
    setAddingProductId(productId);
    setError("");

    try {
      await addToCart(productId, quantity);
      await fetchCartData({ silent: true });
      setJustAddedProductId(productId);
      showNotice(
        quantity > 1
          ? `Added ${quantity} items to your cart`
          : "Item added to your cart"
      );
    } catch (err) {
      setError(err.message || "Could not add item to cart.");
    } finally {
      inFlightAddRef.current.delete(productId);
      setAddingProductId(null);
    }
  };

  const handleUpdateQuantity = async (itemId, nextQuantity) => {
    if (nextQuantity < 1 || inFlightCartUpdateRef.current.has(itemId)) return;
    inFlightCartUpdateRef.current.add(itemId);
    setBusyCartItemId(itemId);
    setError("");

    try {
      await updateCartItem(itemId, nextQuantity);
      await fetchCartData({ silent: true });
    } catch (err) {
      setError(err.message || "Could not update item quantity.");
    } finally {
      inFlightCartUpdateRef.current.delete(itemId);
      setBusyCartItemId(null);
    }
  };

  const handleRemoveItem = async (itemId) => {
    if (inFlightCartUpdateRef.current.has(itemId)) return;
    inFlightCartUpdateRef.current.add(itemId);
    setBusyCartItemId(itemId);
    setError("");

    try {
      await removeCartItem(itemId);
      await fetchCartData({ silent: true });
      showNotice("Item removed from cart");
    } catch (err) {
      setError(err.message || "Could not remove item from cart.");
    } finally {
      inFlightCartUpdateRef.current.delete(itemId);
      setBusyCartItemId(null);
    }
  };

  const handleClearCart = async () => {
    if (isClearingRef.current) return;
    isClearingRef.current = true;
    setIsClearingCart(true);
    setError("");

    try {
      await clearCart();
      await fetchCartData({ silent: true });
      showNotice("Cart cleared");
    } catch (err) {
      setError(err.message || "Could not clear cart.");
    } finally {
      isClearingRef.current = false;
      setIsClearingCart(false);
    }
  };

  const cartQuantityMap = useMemo(() => {
    return cartItems.reduce((map, item) => {
      map[item.productId] = item.quantity;
      return map;
    }, {});
  }, [cartItems]);

  return (
    <div className="app-shell">
      <Header
        activeView={activeView}
        onNavigate={setActiveView}
        cartItemCount={cartSummary.totalItems}
      />

      <main className="app-container">
        {error && (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
            <div className="alert-actions">
              <button
                type="button"
                className="btn-link"
                onClick={() => {
                  fetchProducts(searchQuery);
                  fetchCartData();
                }}
              >
                Retry
              </button>
              <button
                type="button"
                className="btn-link"
                onClick={() => setError("")}
                aria-label="Dismiss error"
              >
                &times;
              </button>
            </div>
          </div>
        )}

        {activeView === "shop" ? (
          <>
            <section className="shop-toolbar">
              <div>
                <h1 className="page-title">Product Catalog</h1>
                <p className="page-subtitle">
                  {productsLoading
                    ? "Fetching products..."
                    : `Showing ${products.length} product${products.length === 1 ? "" : "s"}`}
                </p>
              </div>

              <SearchBar
                query={searchQuery}
                appliedQuery={appliedQuery}
                onQueryChange={setSearchQuery}
                onSearchStart={handleSearchStart}
                onSearchResults={handleSearchResults}
                onSearchCancel={handleSearchCancel}
                onSearchError={handleSearchError}
              />
            </section>

            <ProductList
              products={products}
              loading={productsLoading}
              searchQuery={searchQuery}
              onClearSearch={() => setSearchQuery("")}
              onAddToCart={(productId) => handleAddToCart(productId, 1)}
              onViewProduct={setSelectedProductId}
              addingProductId={addingProductId}
              justAddedProductId={justAddedProductId}
              cartQuantityMap={cartQuantityMap}
            />
          </>
        ) : (
          <>
            <div className="cart-page-heading">
              <h1 className="page-title">Shopping Cart</h1>
              <p className="page-subtitle">
                Review your items and update quantities anytime.
              </p>
            </div>

            <Cart
              items={cartItems}
              summary={cartSummary}
              loading={cartLoading}
              busyItemId={busyCartItemId}
              isClearing={isClearingCart}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              onClearCart={handleClearCart}
              onContinueShopping={() => setActiveView("shop")}
            />
          </>
        )}
      </main>

      <ProductModal
        productId={selectedProductId}
        onClose={() => setSelectedProductId(null)}
        onAddToCart={handleAddToCart}
        isAdding={addingProductId === selectedProductId}
        justAdded={justAddedProductId === selectedProductId}
        quantityInCart={
          selectedProductId ? cartQuantityMap[selectedProductId] || 0 : 0
        }
      />

      {notice && (
        <div className="toast" role="status" aria-live="polite">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
          <span>{notice}</span>
        </div>
      )}
    </div>
  );
}
