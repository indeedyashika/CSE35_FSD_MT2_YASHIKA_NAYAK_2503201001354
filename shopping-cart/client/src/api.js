const API_BASE_URL = "http://localhost:5000";

// Deduplicates simultaneous identical GET requests (e.g., StrictMode double mount)
const inFlightGetRequests = new Map();

async function executeFetch(url, options = {}) {
  const { headers, signal, ...rest } = options;

  let response;
  try {
    response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      signal,
      ...rest,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }
    throw new Error(
      "Unable to connect to the server. Make sure the Express backend is running on http://localhost:5000."
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      (data && (data.error || data.message)) ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

async function request(path, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const url = `${API_BASE_URL}${path}`;

  // Reuse in-flight GET promise when no caller-specific AbortSignal is attached
  if (method === "GET" && !options.signal) {
    const existing = inFlightGetRequests.get(url);
    if (existing) {
      return existing;
    }

    const promise = executeFetch(url, { ...options, method }).finally(() => {
      inFlightGetRequests.delete(url);
    });
    inFlightGetRequests.set(url, promise);
    return promise;
  }

  return executeFetch(url, { ...options, method });
}

// 1. GET /products
export async function getProducts(limit, skip, options = {}) {
  const params = new URLSearchParams();
  if (limit !== undefined && limit !== null) params.set("limit", String(limit));
  if (skip !== undefined && skip !== null) params.set("skip", String(skip));

  const query = params.toString();
  return request(query ? `/products?${query}` : "/products", {
    method: "GET",
    signal: options.signal,
  });
}

// 2. GET /products/:id
export async function getProductById(id, options = {}) {
  return request(`/products/${encodeURIComponent(id)}`, {
    method: "GET",
    signal: options.signal,
  });
}

// 3. GET /products/search?q=...
export async function searchProducts(query, options = {}) {
  const encoded = encodeURIComponent(query.trim());
  return request(`/products/search?q=${encoded}`, {
    method: "GET",
    signal: options.signal,
  });
}

// 4. POST /cart
export async function addToCart(productId, quantity = 1) {
  return request("/cart", {
    method: "POST",
    body: JSON.stringify({
      productId: Number(productId),
      quantity: Number(quantity),
    }),
  });
}

// 5. GET /cart
export async function getCart(options = {}) {
  return request("/cart", {
    method: "GET",
    signal: options.signal,
  });
}

// 6. PUT /cart/:id
export async function updateCartItem(id, quantity) {
  return request(`/cart/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify({ quantity: Number(quantity) }),
  });
}

// 7. DELETE /cart/:id
export async function removeCartItem(id) {
  return request(`/cart/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

// 8. DELETE /cart
export async function clearCart() {
  return request("/cart", {
    method: "DELETE",
  });
}

// 9. GET /cart/summary
export async function getCartSummary(options = {}) {
  return request("/cart/summary", {
    method: "GET",
    signal: options.signal,
  });
}
