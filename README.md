# SmartStock – Inventory Management System

SmartStock is a web-based inventory management system designed to help users manage products, monitor stock levels, and track inventory value through a simple and user-friendly dashboard.

## Features

- **Dashboard:** View product statistics and inventory value.
- **Product Management:** Add, view, update, and delete products.
- **Search Products:** Search products by name, SKU, or category.
- **Stock Monitoring:** Identify low-stock and out-of-stock products.
- **Input Validation:** Validate product details and prevent duplicate SKUs.
- **REST API:** Perform CRUD operations through backend API endpoints.
- **Database Integration:** Store inventory data in MongoDB.

## Technology Stack

- Frontend: React.js, Vite, CSS
- Backend: Node.js, Express.js
- Database: MongoDB
- API Communication: Axios
- Development Tools: VS Code, Git, GitHub

## Project Structure

```text
FIGGA_PROJECT/
├── client/
│   └── src/
│       ├── App.jsx
│       └── App.css
├── server/
│   ├── models/
│   │   └── Product.js
│   ├── routes/
│   │   └── products.js
│   ├── .env
│   └── server.js
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd FIGGA_PROJECT
```

### 2. Start the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/smartstock
```

Start the backend:

```bash
npm run dev
```

### 3. Start the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

Ensure MongoDB is running before starting the backend.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Fetch products |
| GET | `/api/products/stats` | Get inventory statistics |
| POST | `/api/products` | Add a product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

## Learning Outcomes

- Developed RESTful APIs using Express.js.
- Integrated MongoDB with a Node.js backend.
- Implemented CRUD operations and input validation.
- Connected a React frontend with backend APIs.
- Built an inventory dashboard with stock monitoring.

## Future Enhancements

- User authentication and role-based access.
- Inventory transaction history.
- Order management.
- Report generation and data visualization.

---

Developed as a full-stack web development project.
