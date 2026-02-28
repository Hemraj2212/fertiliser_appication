# 🌿 KisanMart — Fertilizer E-Commerce Application

A full-stack e-commerce platform for selling fertilizers from local stores to consumers.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) |
| Containerization | Docker + Docker Compose |

## 🚀 Quick Start (Docker)

```bash
# Clone and run
docker-compose up --build -d

# Seed the database
docker exec kisanmart-backend node seed.js

# Open in browser
# Frontend: http://localhost
# Backend API: http://localhost:5000/api/health
```

## 🛠️ Local Development (Without Docker)

### Prerequisites
- Node.js 18+
- MongoDB running locally

### Backend
```bash
cd backend
npm install

# Update .env file: MONGO_URI=mongodb://localhost:27017/kisanmart
npm run dev        # Start server on port 5000
npm run seed       # Seed database with sample data
```

### Frontend
```bash
cd frontend
npm install
npm run dev        # Start dev server on port 3000
```

## 📝 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@kisanmart.com | admin123 |
| Consumer | hemraj@kisanmart.com | user123 |

## 📡 API Endpoints

### Auth
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Login
- `GET /api/auth/profile` — Get profile (protected)

### Products
- `GET /api/products` — List all products (search, filter, sort, paginate)
- `GET /api/products/:id` — Get single product
- `POST /api/products` — Create product (admin)
- `PUT /api/products/:id` — Update product (admin)
- `DELETE /api/products/:id` — Delete product (admin)

### Orders
- `POST /api/orders` — Create order (protected)
- `GET /api/orders/my` — My orders (protected)
- `GET /api/orders` — All orders (admin)
- `PUT /api/orders/:id/status` — Update status (admin)

### Stores
- `GET /api/stores` — List all stores
- `GET /api/stores/:id` — Get single store
- `POST /api/stores` — Create store (admin)

## 📁 Project Structure

```
fertilizer_app/
├── docker-compose.yml
├── README.md
├── backend/
│   ├── Dockerfile
│   ├── server.js
│   ├── seed.js
│   ├── .env
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   └── Store.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── orderRoutes.js
│   │   └── storeRoutes.js
│   └── middleware/
│       └── authMiddleware.js
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── api.js
        ├── index.css
        ├── main.jsx
        ├── context/
        │   ├── AuthContext.jsx
        │   └── CartContext.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   └── Footer.jsx
        └── pages/
            ├── Home.jsx
            ├── Products.jsx
            ├── ProductDetail.jsx
            ├── Cart.jsx
            ├── Login.jsx
            ├── Register.jsx
            ├── Orders.jsx
            ├── Stores.jsx
            └── AdminDashboard.jsx
```

## 🌟 Features

- 🔐 JWT Authentication (consumer & admin roles)
- 🛒 Full cart & checkout flow with COD
- 📦 Order tracking with status updates
- 🏪 Local store directory
- 🔍 Product search, category filter, sorting
- 📱 Fully responsive dark-green premium theme
- ⚙️ Admin dashboard (product CRUD, order management)
- 🐳 One-command Docker deployment

---

Made with 💚 for Indian farmers by KisanMart Team.
