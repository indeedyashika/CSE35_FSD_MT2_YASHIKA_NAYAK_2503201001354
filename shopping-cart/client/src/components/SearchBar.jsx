import { useEffect, useRef, useState } from "react";
import { getProducts, searchProducts } from "../api.js";

export default function SearchBar({
  query,
  appliedQuery = "",
  onQueryChange,
  onSearchStart,
  onSearchResults,
  onSearchCancel,
  onSearchError,
  debounceMs = 400,
}) {
  const [isSearching, setIsSearching] = useState(false);
  const hasPendingSearchRef = useRef(false);

  useEffect(() => {
    const trimmed = query.trim();

    // Prevent duplicate requests when trimmed query matches currently displayed results
    if (trimmed === appliedQuery) {
      if (hasPendingSearchRef.current) {
        hasPendingSearchRef.current = false;
        setIsSearching(false);
        onSearchCancel?.();
      }
      return undefined;
    }

    const controller = new AbortController();
    const delay = trimmed === "" ? 0 : debounceMs;

    const timer = setTimeout(async () => {
      hasPendingSearchRef.current = true;
      setIsSearching(true);
      onSearchStart();

      try {
        const data = trimmed
          ? await searchProducts(trimmed, { signal: controller.signal })
          : await getProducts(undefined, undefined, { signal: controller.signal });

        hasPendingSearchRef.current = false;
        onSearchResults(data.products || [], trimmed);
      } catch (error) {
        if (error.name === "AbortError") {
          return;
        }
        hasPendingSearchRef.current = false;
        onSearchError(error.message || "Failed to search products.");
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, delay);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    query,
    appliedQuery,
    debounceMs,
    onSearchStart,
    onSearchResults,
    onSearchCancel,
    onSearchError,
  ]);

  return (
    <div className="search-bar" role="search">
      <div className="search-input-wrapper">
        <svg
          className="search-icon"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>

        <input
          type="search"
          className="search-input"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search products (e.g., phone, laptop, perfume)..."
          aria-label="Search products"
        />

        {isSearching && (
          <span
            className="spinner search-spinner"
            aria-label="Searching products"
            role="status"
          />
        )}

        {query && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={() => onQueryChange("")}
            aria-label="Clear search"
          >
            &times;
          </button>
        )}
      </div>
    </div>
  );
}
