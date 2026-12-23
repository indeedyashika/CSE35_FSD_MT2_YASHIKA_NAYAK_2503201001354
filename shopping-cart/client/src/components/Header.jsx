export default function Header({ activeView, onNavigate, cartItemCount }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <button
          type="button"
          className="brand-button"
          onClick={() => onNavigate("shop")}
        >
          <span className="brand-icon" aria-hidden="true">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
          </span>
          <span className="brand-name">ShopCart</span>
        </button>

        <nav className="header-nav" aria-label="Main navigation">
          <button
            type="button"
            className={`nav-link ${activeView === "shop" ? "active" : ""}`}
            onClick={() => onNavigate("shop")}
          >
            Shop
          </button>

          <button
            type="button"
            className={`cart-nav-button ${activeView === "cart" ? "active" : ""}`}
            onClick={() => onNavigate("cart")}
            aria-label={`View shopping cart, ${cartItemCount} items`}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="8" cy="21" r="1" />
              <circle cx="19" cy="21" r="1" />
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
            <span>Cart</span>
            <span className="cart-badge">{cartItemCount}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
