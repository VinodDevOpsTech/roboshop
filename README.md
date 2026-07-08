# RoboShop - Production-Ready Microservices E-Commerce Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Docker](https://img.shields.io/badge/Docker-Enabled-blue.svg)](https://www.docker.com/)
[![Node.js](https://img.shields.io/badge/Node.js-20.x-green.svg)](https://nodejs.org/)
[![Python](https://img.shields.io/badge/Python-3.11-blue.svg)](https://www.python.org/)

RoboShop is a fully containerized, production-grade e-commerce microservices platform built
with clean architecture, SOLID principles, and modern DevOps practices. Each service is
independently deployable and communicates via REST APIs and asynchronous messaging.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Folder Structure](#folder-structure)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Build](#build)
- [Run](#run)
- [Testing](#testing)
- [API Endpoints](#api-endpoints)
- [Service Communication](#service-communication)
- [Contributing](#contributing)
- [License](#license)

---

## Architecture Overview

```
                        +-----------------+
                        |    Frontend     |  (Nginx)
                        |   Port: 80      |
                        +--------+--------+
                                 |
        +------------------------+------------------------+
        |                        |                        |
+-------+-------+        +-------+-------+        +-------+-------+
|   Catalogue   |        |     User      |        |     Cart      |
|  (Node.js)    |        |   (Node.js)   |        |   (Node.js)   |
|  Port: 8080   |        |  Port: 8080   |        |  Port: 8080   |
+-------+-------+        +-------+-------+        +-------+-------+
        |                        |                        |
        |                        |                        |
+-------+-------+        +-------+-------+        +-------+-------+
|   MongoDB     |        |    Redis      |<-------+    Redis      |
|               |        |               |        |               |
+---------------+        +---------------+        +---------------+

+-------+-------+        +-------+-------+        +-------+-------+
|   Shipping    |        |   Payment     |        |   RabbitMQ    |
|  (Python)     |<------>|  (Python)     |<------>|               |
|  Port: 8080   |        |  Port: 8080   |        |               |
+-------+-------+        +---------------+        +---------------+
        |
+-------v-------+
|    MySQL      |
+---------------+
```

---

## Folder Structure

```
roboshop/
├── frontend/                 # Nginx-based static frontend
├── catalogue/                # Node.js - Product catalogue service
├── user/                     # Node.js - User management service
├── cart/                     # Node.js - Shopping cart service
├── shipping/                 # Python - Shipping service
├── payment/                  # Python - Payment processing service
├── mongodb/                  # MongoDB container with init script
├── mysql/                    # MySQL container with init script
├── redis/                    # Redis container with custom config
├── rabbitmq/                 # RabbitMQ container with custom config
├── docker-compose.yml        # Orchestrates all services
├── .gitignore
├── README.md
└── LICENSE
```

---

## Tech Stack

| Layer            | Technology                       |
|------------------|----------------------------------|
| Frontend         | Nginx, HTML5, CSS3, JavaScript   |
| Catalogue        | Node.js, Express, MongoDB        |
| User             | Node.js, Express, MongoDB, Redis |
| Cart             | Node.js, Express, Redis          |
| Shipping         | Python, FastAPI, MySQL, RabbitMQ |
| Payment          | Python, FastAPI, RabbitMQ        |
| Databases        | MongoDB, MySQL, Redis            |
| Messaging        | RabbitMQ                         |
| Containerization | Docker, Docker Compose           |

---

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) >= 20.10
- [Docker Compose](https://docs.docker.com/compose/install/) >= v2.0
- 4 GB RAM minimum
- 10 GB free disk space

---

## Installation

```bash
# Clone the repository
git clone https://github.com/<your-org>/roboshop.git
cd roboshop

# (Optional) Verify environment
docker --version
docker compose version
```

---

## Environment Variables

Each service ships with a `.env.example` file. Copy it to `.env` and adjust as needed:

```bash
cp catalogue/.env.example catalogue/.env
cp user/.env.example user/.env
cp cart/.env.example cart/.env
cp shipping/.env.example shipping/.env
cp payment/.env.example payment/.env
```

For local Docker Compose usage, defaults baked into `docker-compose.yml` are sufficient.

---

## Build

```bash
# Build all service images
docker compose build

# Build a specific service
docker compose build catalogue
```

---

## Run

```bash
# Start the entire stack in detached mode
docker compose up -d

# View logs
docker compose logs -f

# Check running services
docker compose ps
```

The frontend is available at `http://localhost`. Internal service ports are exposed on
`localhost` as documented in `docker-compose.yml`.

To stop everything:

```bash
docker compose down           # Stop and remove containers
docker compose down -v        # Also remove volumes (clean slate)
```

---

## Testing

```bash
# Smoke test - frontend
curl http://localhost/

# Health check endpoints
curl http://localhost:8080/health   # behind nginx or direct service port
```

Each Node service exposes `/health`. Each Python service exposes `/health`.

---

## API Endpoints

### Catalogue (Node.js)
- `GET    /products`                - List all products
- `GET    /products/:id`            - Get product by ID
- `POST   /products`                - Create product
- `PUT    /products/:id`            - Update product
- `DELETE /products/:id`            - Delete product
- `GET    /health`                  - Health check

### User (Node.js)
- `POST   /register`                - Register a new user
- `POST   /login`                   - Login user
- `GET    /users/:id`               - Get user profile
- `PUT    /users/:id`               - Update user profile
- `DELETE /users/:id`               - Delete user
- `GET    /health`                  - Health check

### Cart (Node.js)
- `GET    /cart/:userId`            - Get user's cart
- `POST   /cart/:userId/items`      - Add item to cart
- `PUT    /cart/:userId/items/:id`  - Update cart item
- `DELETE /cart/:userId/items/:id`  - Remove cart item
- `DELETE /cart/:userId`            - Clear cart
- `GET    /health`                  - Health check

### Shipping (Python)
- `POST   /shipping`                - Create shipment
- `GET    /shipping/:id`            - Get shipment
- `GET    /shipping`                - List shipments
- `GET    /health`                  - Health check

### Payment (Python)
- `POST   /payment`                 - Process payment
- `GET    /payment/:id`             - Get payment
- `GET    /payments`                - List payments
- `GET    /health`                  - Health check

---

## Service Communication

| From       | To         | Protocol                |
|------------|------------|-------------------------|
| Frontend   | Catalogue  | HTTP (REST)             |
| Frontend   | User       | HTTP (REST)             |
| Frontend   | Cart       | HTTP (REST)             |
| Cart       | Catalogue  | HTTP (REST)             |
| Cart       | Redis      | TCP                     |
| User       | MongoDB    | TCP                     |
| User       | Redis      | TCP                     |
| Catalogue  | MongoDB    | TCP                     |
| Shipping   | MySQL      | TCP                     |
| Shipping   | RabbitMQ   | AMQP                    |
| Payment    | RabbitMQ   | AMQP                    |

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/my-feature`)
3. Commit your changes (`git commit -m "feat: add my feature"`)
4. Push to the branch (`git push origin feature/my-feature`)
5. Open a Pull Request

Please follow conventional commit messages and ensure each service remains independently
buildable and testable.

---

## License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.
