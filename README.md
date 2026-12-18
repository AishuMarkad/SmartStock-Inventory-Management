# SmartStock Inventory Management System

SmartStock is a web-based inventory management application for maintaining a product catalogue and monitoring stock levels. It addresses the everyday problem of tracking product quantities and inventory value across a catalogue, where low or depleted stock can otherwise be difficult to spot.

## Features

- Create, view, update, and delete products.
- Search products by name, SKU, or category.
- View inventory statistics, including product counts, total units, and inventory value.
- Identify low-stock and out-of-stock products using each product's low-stock threshold.
- Manage product details, quantities, prices, and stock thresholds.
- Validate product input and prevent duplicate SKUs.

The Orders screen is a placeholder; order records and order management are not connected in this version.

## Technology stack

- **Frontend:** React, Vite, CSS, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose

## Architecture

The React application in `client/` renders the dashboard, product catalogue, and inventory views. It sends HTTP requests through Axios to the Express API in `server/`. The API validates product data and uses the Mongoose `Product` model to read and write documents in MongoDB.

```text
SmartStock-Inventory-Management/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       ├── main.jsx
│       └── assets/
├── server/
│   ├── .env                 # Local-only configuration; do not commit
│   ├── .gitignore           # Excludes .env and node_modules
│   ├── package.json
│   ├── server.js            # Express setup and MongoDB connection
│   ├── models/
│   │   └── Product.js       # Mongoose product schema
│   └── routes/
│       └── products.js      # Product CRUD and statistics endpoints
└── README.md
```

## Setup on Windows PowerShell

### Prerequisites

- Node.js and npm
- MongoDB running locally, or a MongoDB connection URI

Clone the repository (replace the URL with the repository's actual Git URL):

```powershell
git clone <https://github.com/AishuMarkad/SmartStock-Inventory-Management.git>
Set-Location .\SmartStock-Inventory-Management
```

### Configure and start the backend

Install the backend dependencies:

```powershell
Set-Location .\server
npm install
```

Create `server\.env` with local settings:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/smartstock
```

Start the API:

```powershell
npm run dev
```

The API connects to MongoDB before listening on port `5000`. Keep this terminal open.

### Start the frontend

Open a second PowerShell terminal at the project root and install frontend dependencies:

```powershell
Set-Location .\client
npm install
npm run dev
```

Open the local URL printed by Vite.

## Environment variables and credentials

The backend reads these variables from `server\.env`:

| Variable | Purpose | Example |
|---|---|---|
| `PORT` | Port used by the Express server | `5000` |
| `MONGO_URI` | MongoDB connection URI | `mongodb://127.0.0.1:27017/smartstock` |

The local MongoDB URI above is an example, not a credential. For a hosted database, keep the real URI and password private: put them only in the local `server\.env` file or a secure deployment secret store, and never commit or paste them into source code, screenshots, or public documentation. The server's `.gitignore` excludes `.env`.

## API endpoints

The backend base URL in local development is `http://localhost:5000`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | API status message |
| `GET` | `/api/products` | List products; supports optional `search`, `category`, and `status` query parameters |
| `GET` | `/api/products/stats` | Return product, unit, stock-status, and inventory-value statistics |
| `POST` | `/api/products` | Create a product |
| `PUT` | `/api/products/:id` | Update a product |
| `DELETE` | `/api/products/:id` | Delete a product |

For the list endpoint, `status` accepts `out`, `low`, or `in`. Product data includes a name, SKU, category, quantity, price, and optional low-stock threshold.

## Manual validation testing

The following API validation cases were manually verified using PowerShell requests:

- Whitespace-only quantity was rejected.
- Decimal quantity was rejected.
- Negative price was rejected.
- Negative low-stock threshold was rejected.
- Valid product creation succeeded.
- A `PUT` request that omitted `lowStockThreshold` preserved the product's existing threshold.

## AI development experience

Code0 was used to:

- Review the existing application architecture without modifying files.
- Implement route-level and Mongoose schema validation improvements.
- Manually verify the API validation behavior using PowerShell requests.

## Screenshots and Demo

### Products Page
![SmartStock Products Page](screenshots/products.png)

### Dashboard
![SmartStock Dashboard](screenshots/dashboard.png)

### Inventory
![SmartStock Inventory](screenshots/inventory.png)

### Add Product
![Add Product](screenshots/add-product.png)

