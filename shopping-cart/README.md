# 1. Project Title
**Full-Stack Shopping Cart Application (React + Express)**

---

# 2. Introduction
This project is a full-stack Shopping Cart web application built with React (Vite) on the frontend and Node.js with Express on the backend. Users can browse products, search items in real time, view product details, and manage their shopping cart. All product data is fetched through the Express backend from DummyJSON so the frontend communicates only with the local server.

---

# 3. Objectives
- Build a decoupled full-stack web application using React (Vite) and Express.js.
- Fetch and search product data from DummyJSON strictly through backend REST APIs.
- Implement complete shopping cart operations (add, view, update quantity, remove, clear, and summary) using in-memory storage.
- Design a clean, responsive user interface that adapts smoothly to desktop, tablet, and mobile screens.
- Keep frontend API calls organized in a single module with proper error handling and loading feedback.

---

# 4. Technologies Used
- **Frontend:** React 19, Vite, JavaScript (ES6+), Plain CSS, Fetch API
- **Backend:** Node.js, Express.js, CORS
- **External Data Source:** DummyJSON Products API (`https://dummyjson.com/products`)
- **Tools:** npm, Git, Postman

---

# 5. Folder Structure
```text
shopping-cart/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── components/
│       │   ├── Cart.jsx
│       │   ├── CartItem.jsx
│       │   ├── Header.jsx
│       │   ├── ProductCard.jsx
│       │   ├── ProductList.jsx
│       │   ├── ProductModal.jsx
│       │   └── SearchBar.jsx
│       ├── App.jsx
│       ├── api.js
│       ├── main.jsx
│       └── styles.css
└── server/
    ├── package.json
    └── server.js
```

---

# 6. Backend API Endpoints

| Method | Endpoint | Request Body / Query | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/products` | Optional `?limit=&skip=` | Fetches all products from DummyJSON. |
| `GET` | `/products/:id` | Route param `:id` | Fetches details of a single product by ID. |
| `GET` | `/products/search` | Query `?q=phone` | Searches products by keyword using DummyJSON. |
| `POST` | `/cart` | `{ "productId": 1, "quantity": 1 }` | Adds a product to the cart or increases its quantity if it already exists. |
| `GET` | `/cart` | — | Returns all items currently in the cart. |
| `PUT` | `/cart/:id` | `{ "quantity": 2 }` | Updates the quantity of a specific cart item. |
| `DELETE` | `/cart/:id` | Route param `:id` | Removes a single item from the cart. |
| `DELETE` | `/cart` | — | Clears all items from the cart. |
| `GET` | `/cart/summary` | — | Returns total items, total unique products, and subtotal. |

---

# 7. React Components and Their Functions
- **App.jsx:** Manages overall application state (products, cart items, summary, active view, errors, and toast notifications) and connects all components to `api.js`.
- **Header.jsx:** Displays the app logo (`ShopCart`), Shop navigation link, and Cart button with a live item count badge.
- **SearchBar.jsx:** Lets users search products by name with a 400ms debounce, loading indicator, and clear button connected to `/products/search`.
- **ProductList.jsx:** Displays products in a responsive grid (4 columns on desktop, 3 on tablet, 2 on mobile) and handles loading skeletons and empty search states.
- **ProductCard.jsx:** Shows each product's image, category, name, price, rating, and Add to Cart button with instant feedback.
- **ProductModal.jsx:** Opens when a product is clicked, fetches full details from `/products/:id`, and allows adding a chosen quantity to the cart.
- **Cart.jsx:** Displays all cart items, order summary (unique products, total quantity, subtotal), Clear Cart with confirmation, Continue Shopping button, and an empty cart state.
- **CartItem.jsx:** Displays a single cart item's image, name, unit price, line total, `+` / `−` quantity controls, and Remove button.

---

# 8. Steps to Install and Run the Project

### Step 1: Install Backend Dependencies
```bash
cd shopping-cart/server
npm install
```

### Step 2: Start the Backend Server (Port 5000)
```bash
npm run dev
```
The Express API will run at `http://localhost:5000`.

### Step 3: Install Frontend Dependencies (New Terminal)
```bash
cd shopping-cart/client
npm install
```

### Step 4: Start the Frontend App (Port 5173)
```bash
npm run dev
```
Open `http://localhost:5173` in your browser to use the application.

---

# 9. Conclusion
The Shopping Cart Application successfully demonstrates how a React frontend and an Express backend work together through REST APIs. It provides smooth product browsing, debounced search, live cart management, and responsive layouts across devices. The modular setup makes the project easy to maintain and extend with features like a database or checkout flow in the future.
