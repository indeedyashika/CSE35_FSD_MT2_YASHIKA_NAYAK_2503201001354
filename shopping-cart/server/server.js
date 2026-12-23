const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;
const DUMMYJSON_BASE_URL = "https://dummyjson.com";
const FETCH_TIMEOUT_MS = 10000;

// In-memory cart storage
let cart = [];

// ============================================================================
// Custom Error & Helper Utilities
// ============================================================================

class HttpError extends Error {
  constructor(status, message, details = null) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/**
 * Parses and validates that a value is a strict base-10 positive integer (>= 1).
 */
function parsePositiveInt(value, fieldName) {
  if (value === undefined || value === null || value === "") {
    throw new HttpError(400, `${fieldName} is required.`);
  }

  if (typeof value === "boolean" || typeof value === "object") {
    throw new HttpError(400, `${fieldName} must be a positive integer.`);
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!/^\d+$/.test(trimmed)) {
      throw new HttpError(400, `${fieldName} must be a positive integer.`);
    }
    const parsed = Number(trimmed);
    if (!Number.isSafeInteger(parsed) || parsed < 1) {
      throw new HttpError(400, `${fieldName} must be a positive integer.`);
    }
    return parsed;
  }

  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1) {
    throw new HttpError(400, `${fieldName} must be a positive integer.`);
  }

  return value;
}

/**
 * Parses and validates an optional strict base-10 non-negative integer (>= 0).
 */
function parseOptionalNonNegativeInt(value, fieldName) {
  if (value === undefined || value === "") {
    return null;
  }

  if (typeof value === "boolean" || typeof value === "object") {
    throw new HttpError(400, `${fieldName} must be a non-negative integer.`);
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!/^\d+$/.test(trimmed)) {
      throw new HttpError(400, `${fieldName} must be a non-negative integer.`);
    }
    const parsed = Number(trimmed);
    if (!Number.isSafeInteger(parsed) || parsed < 0) {
      throw new HttpError(400, `${fieldName} must be a non-negative integer.`);
    }
    return parsed;
  }

  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new HttpError(400, `${fieldName} must be a non-negative integer.`);
  }

  return value;
}

/**
 * Fetches JSON data from DummyJSON with timeout and upstream error handling.
 */
async function fetchFromDummyJSON(path) {
  const url = `${DUMMYJSON_BASE_URL}${path}`;
  let response;

  try {
    response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
  } catch (error) {
    if (error.name === "TimeoutError" || error.name === "AbortError") {
      throw new HttpError(
        504,
        "Product service timed out. Please try again later."
      );
    }
    throw new HttpError(
      503,
      "Product service (DummyJSON) is currently unavailable."
    );
  }

  if (response.status === 404) {
    throw new HttpError(404, "Product not found.");
  }

  if (!response.ok) {
    throw new HttpError(
      502,
      `Upstream product service responded with status ${response.status}.`
    );
  }

  try {
    return await response.json();
  } catch {
    throw new HttpError(
      502,
      "Received an invalid response from the product service."
    );
  }
}

/**
 * Formats a cart item with its computed lineTotal.
 */
function formatCartItem(item) {
  return {
    id: item.id,
    productId: item.productId,
    title: item.title,
    price: item.price,
    thumbnail: item.thumbnail,
    category: item.category,
    brand: item.brand,
    quantity: item.quantity,
    lineTotal: Number((item.price * item.quantity).toFixed(2)),
  };
}

/**
 * Computes cart totals (total items, total unique products, and subtotal).
 */
function calculateCartSummary() {
  const totalUniqueProducts = cart.length;
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const rawSubtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return {
    totalItems,
    totalUniqueProducts,
    subtotal: Number(rawSubtotal.toFixed(2)),
  };
}

// ============================================================================
// Middleware
// ============================================================================

app.use(cors());
app.use(express.json());

// ============================================================================
// Health Check Route
// ============================================================================

app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Shopping Cart API is running" });
});

// ============================================================================
// Product Routes (Proxy to DummyJSON)
// ============================================================================

// 1. GET /products - Fetch all products from DummyJSON
app.get("/products", async (req, res, next) => {
  try {
    const limit = parseOptionalNonNegativeInt(req.query.limit, "limit");
    const skip = parseOptionalNonNegativeInt(req.query.skip, "skip");

    const params = new URLSearchParams();
    if (limit !== null) params.set("limit", String(limit));
    if (skip !== null) params.set("skip", String(skip));

    const queryString = params.toString();
    const path = queryString ? `/products?${queryString}` : "/products";
    const data = await fetchFromDummyJSON(path);

    res.json(data);
  } catch (error) {
    next(error);
  }
});

// 3. GET /products/search?q=phone - Search products using DummyJSON search API
// Defined before /products/:id so "search" is not treated as an :id parameter.
app.get("/products/search", async (req, res, next) => {
  try {
    const query = typeof req.query.q === "string" ? req.query.q.trim() : "";

    if (!query) {
      throw new HttpError(
        400,
        'Query parameter "q" is required and cannot be empty.'
      );
    }

    const encodedQuery = encodeURIComponent(query);
    const data = await fetchFromDummyJSON(`/products/search?q=${encodedQuery}`);

    res.json(data);
  } catch (error) {
    next(error);
  }
});

// 2. GET /products/:id - Fetch a particular product by ID
app.get("/products/:id", async (req, res, next) => {
  try {
    const productId = parsePositiveInt(req.params.id, "Product ID");
    const product = await fetchFromDummyJSON(`/products/${productId}`);

    res.json(product);
  } catch (error) {
    next(error);
  }
});

// ============================================================================
// Cart Routes (In-Memory Storage)
// ============================================================================

// 4. POST /cart - Add a product to the cart (or increment quantity if it exists)
app.post("/cart", async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      throw new HttpError(400, "Request body must be a JSON object.");
    }

    const productId = parsePositiveInt(req.body.productId, "productId");
    const quantity =
      req.body.quantity === undefined
        ? 1
        : parsePositiveInt(req.body.quantity, "quantity");

    const existingItem = cart.find((item) => item.productId === productId);

    if (existingItem) {
      existingItem.quantity += quantity;
      return res.status(200).json({
        message: "Product quantity increased in cart.",
        item: formatCartItem(existingItem),
        summary: calculateCartSummary(),
      });
    }

    // Fetch product details from DummyJSON to ensure it exists and capture metadata
    const product = await fetchFromDummyJSON(`/products/${productId}`);

    const newItem = {
      id: product.id,
      productId: product.id,
      title: product.title,
      price: Number(product.price),
      thumbnail: product.thumbnail || "",
      category: product.category || "",
      brand: product.brand || "",
      quantity,
    };

    cart.push(newItem);

    return res.status(201).json({
      message: "Product added to cart.",
      item: formatCartItem(newItem),
      summary: calculateCartSummary(),
    });
  } catch (error) {
    next(error);
  }
});

// 5. GET /cart - Return all cart items
app.get("/cart", (req, res) => {
  const items = cart.map(formatCartItem);
  res.json({
    items,
    count: items.length,
  });
});

// 9. GET /cart/summary - Return total items, total unique products, and subtotal
app.get("/cart/summary", (req, res) => {
  res.json(calculateCartSummary());
});

// 6. PUT /cart/:id - Update the quantity of a cart item
app.put("/cart/:id", (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      throw new HttpError(400, "Request body must be a JSON object.");
    }

    const itemId = parsePositiveInt(req.params.id, "Cart item ID");
    const quantity = parsePositiveInt(req.body.quantity, "quantity");

    const item = cart.find((entry) => entry.id === itemId);
    if (!item) {
      throw new HttpError(404, `Cart item with ID ${itemId} not found.`);
    }

    item.quantity = quantity;

    res.json({
      message: "Cart item quantity updated.",
      item: formatCartItem(item),
      summary: calculateCartSummary(),
    });
  } catch (error) {
    next(error);
  }
});

// 7. DELETE /cart/:id - Remove a particular item from the cart
app.delete("/cart/:id", (req, res, next) => {
  try {
    const itemId = parsePositiveInt(req.params.id, "Cart item ID");
    const index = cart.findIndex((entry) => entry.id === itemId);

    if (index === -1) {
      throw new HttpError(404, `Cart item with ID ${itemId} not found.`);
    }

    const [removedItem] = cart.splice(index, 1);

    res.json({
      message: "Cart item removed.",
      removedItem: formatCartItem(removedItem),
      summary: calculateCartSummary(),
    });
  } catch (error) {
    next(error);
  }
});

// 8. DELETE /cart - Clear the entire cart
app.delete("/cart", (req, res) => {
  cart = [];
  res.json({
    message: "Cart cleared.",
    items: [],
    summary: calculateCartSummary(),
  });
});

// ============================================================================
// 404 & Error Handling Middleware
// ============================================================================

app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found.` });
});

app.use((err, req, res, next) => {
  // Handle malformed JSON request bodies
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON payload." });
  }

  if (err instanceof HttpError) {
    return res.status(err.status).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  console.error("Unexpected server error:", err);
  return res.status(500).json({ error: "Internal server error." });
});

// ============================================================================
// Start Server
// ============================================================================

app.listen(PORT, () => {
  console.log(`Shopping Cart server running on http://localhost:${PORT}`);
});
