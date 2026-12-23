const API_BASE_URL = "http://localhost:5000";

async function request(path, options = {}) {
  const { headers, ...rest } = options;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      ...rest,
    });
  } catch {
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

export async function getProducts(limit, skip) {
  const params = new URLSearchParams();
  if (limit !== undefined) params.set("limit", String(limit));
  if (skip !== undefined) params.set("skip", String(skip));

  const query = params.toString();
  return request(query ? `/products?${query}` : "/products");
}

export async function getProductById(id) {
  return request(`/products/${id}`);
}

export async function searchProducts(query) {
  const encoded = encodeURIComponent(query.trim());
  return request(`/products/search?q=${encoded}`);
}

export async function getCart() {
  return request("/cart");
}

export async function getCartSummary() {
  return request("/cart/summary");
}

export async function addToCart(productId, quantity = 1) {
  return request("/cart", {
    method: "POST",
    body: JSON.stringify({ productId, quantity }),
  });
}

export async function updateCartItem(id, quantity) {
  return request(`/cart/${id}`, {
    method: "PUT",
    body: JSON.stringify({ quantity }),
  });
}

export async function removeCartItem(id) {
  return request(`/cart/${id}`, {
    method: "DELETE",
  });
}

export async function clearCart() {
  return request("/cart", {
    method: "DELETE",
  });
}
