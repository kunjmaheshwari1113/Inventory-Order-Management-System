# StockVibe - Premium Inventory & Order Management System

StockVibe is a production-grade, containerized Full-Stack Inventory & Order Management System. It features a responsive React client, a high-performance Python FastAPI backend, and a PostgreSQL database.

This project is fully containerized, structured for monorepo development, and pre-configured for free cloud deployment on Render.

---

## Technical Stack

- **Backend API**: Python, FastAPI, SQLAlchemy ORM, Alembic Migrations, Pydantic Schema Validation.
- **Frontend Client**: React (Vite compilation), React Router (client-side routing), Axios (API client), Custom Vanilla CSS (Futuristic glassmorphism aesthetics).
- **Database**: PostgreSQL (relational storage, schema constraints, transaction safeguards).
- **Containerization**: Docker, Docker Compose (multi-stage optimized layers, non-root runner security).
- **Cloud Deployment**: Render Infrastructure-as-Code (`render.yaml`).

---

## Key Features

1. **Dashboard Overview**: Live statistical cards displaying total products, customers, orders, and a low-stock alert dashboard (when stock &le; 5 units).
2. **Product Catalog**: Full CRUD (Create, Read, Update, Delete) capability with unique SKU validation, positive pricing checks, and stock constraints.
3. **Customer Directory**: Customer profiles management (name, phone) with unique and validated email filters.
4. **Order Wizard**: Multi-product invoicing, automated totals calculation by the backend, pessimistic concurrency locks, and atomic stock-check transactions (rejecting orders exceeding stock and decrementing stock on success).
5. **Invoice Control**: Cancel orders to automatically delete invoice items and restore product stock levels.

---

## Folder Structure

```text
inventory-system/
│
├── backend/                  # FastAPI Application
│   ├── app/
│   │   ├── api/              # Product, Customer, Order routers
│   │   ├── core/             # Configuration & custom exceptions
│   │   ├── database/         # Engine & Session creation
│   │   ├── models/           # SQLAlchemy DB models (Products, Customers, Orders, Items)
│   │   ├── schemas/          # Pydantic validation schemas
│   │   ├── services/         # Transactions & Core Business Logic
│   │   └── main.py           # Entrypoint file
│   │
│   ├── alembic/              # Migration files
│   ├── alembic.ini
│   ├── Dockerfile            # slim-python image, non-root user
│   ├── requirements.txt      # PyPI packages
│   └── .dockerignore
│
├── frontend/                 # React Vite Client
│   ├── public/
│   ├── src/
│   │   ├── components/       # Pages (Dashboard, Product, Customer, Order)
│   │   ├── context/          # Toast/Notification Context Manager
│   │   ├── services/         # Axios API HTTP client
│   │   ├── App.jsx           # Main routing entry
│   │   ├── index.css         # Modern glassmorphism dark theme CSS
│   │   └── index.jsx         # Render bootstrap root
│   │
│   ├── Dockerfile            # Multi-stage build (Node build + Nginx serve)
│   ├── nginx.conf            # SPA routing rewrite configurations
│   ├── package.json          # Node dependencies
│   └── .dockerignore
│
├── docker-compose.yml        # Multi-container local orchestration
├── render.yaml               # Render Infrastructure setup
├── .gitignore
└── README.md
```

---

## Local Setup Instructions

### Pre-requisites
- [Docker & Docker Desktop](https://www.docker.com/) installed.
- [Node.js](https://nodejs.org/) (optional, for local development outside containers).
- [Python 3.12](https://www.python.org/) (optional, for local backend environment).

### 1. Environment Variables configuration
Create a `.env` file in the root directory:
```env
# Database configurations
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=inventory_db

# Frontend Configurations
VITE_API_URL=http://localhost:8000/api
```

### 2. Launching Docker Compose
Run the following command in the root folder of the project to build and spin up the database, API, and static site containers:
```bash
docker-compose up --build
```

- **Frontend Client**: Accessible at [http://localhost:3000](http://localhost:3000)
- **FastAPI OpenAPI Swagger Documentation**: Accessible at [http://localhost:8000/docs](http://localhost:8000/docs)
- **PostgreSQL Database Engine**: Runs internally on port `5432`

---

## API Documentation Reference

All endpoints conform to the consistent JSON error responses format:
```json
{
  "success": false,
  "message": "Error details here"
}
```

### 🏷️ Products Endpoint Index
- `POST /api/products` - Register a new product unit. (SKU must be unique)
- `GET /api/products` - Retrieve all products list.
- `GET /api/products/{id}` - Read detailed product attributes.
- `PUT /api/products/{id}` - Modify details (checks SKU conflicts and stock limits).
- `DELETE /api/products/{id}` - Erase a product from the database.

### 👥 Customers Endpoint Index
- `POST /api/customers` - Register a customer. (Email must be unique and validated)
- `GET /api/customers` - Retrieve customer list.
- `GET /api/customers/{id}` - Read customer contact details.
- `DELETE /api/customers/{id}` - Remove customer profile (cascades order removal).

### 🛒 Orders Endpoint Index
- `POST /api/orders` - Place multi-product orders. (Runs transactional checks, stock allocation, and total calculation)
- `GET /api/orders` - Read history of placed orders.
- `GET /api/orders/{id}` - Inspect specific invoice line items.
- `DELETE /api/orders/{id}` - Cancel invoice and restore item stock.

---

## Cloud Deployment (Render)

This application is ready to deploy directly via Render blueprint pipelines:
1. Connect your Github repository containing this monorepo to Render.
2. Go to **Blueprints** on Render and click **New Blueprint Instance**.
3. Choose your repository. Render will automatically parse the `render.yaml` file, provisioning:
   - A PostgreSQL Database server.
   - A Dockerized Web Service for the FastAPI Backend.
   - A Static Hosting Service for the React Frontend.
4. Render handles database connection injection automatically.

---

## Docker Hub Image Operations

To build, tag, and distribute standalone containers, run the following workflow commands in your CLI (replace `dockerhubusername` with your Docker Hub handle):

### 1. Build local production images
```bash
# Build backend image
docker build -t inventory-backend:latest ./backend

# Build frontend image
docker build -t inventory-frontend:latest ./frontend
```

### 2. Tag images with Docker Hub path
```bash
docker tag inventory-backend:latest dockerhubusername/inventory-backend:latest
docker tag inventory-frontend:latest dockerhubusername/inventory-frontend:latest
```

### 3. Login and Push to Docker Hub registry
```bash
docker login
docker push dockerhubusername/inventory-backend:latest
docker push dockerhubusername/inventory-frontend:latest
```

---

## Deployment Links Template
Once deployed, the live endpoints follow these formats:
- **Client Frontend UI URL**: `https://inventory-system-web.onrender.com`
- **Backend API URL**: `https://inventory-backend-api.onrender.com/api`
- **Swagger Docs URL**: `https://inventory-backend-api.onrender.com/docs`
- **Docker Hub Repository Link**: `https://hub.docker.com/r/dockerhubusername/inventory-backend`
