# Shipping Service

Python 3.11 / FastAPI microservice that manages RoboShop shipments.
Uses **MySQL** for persistence and consumes `ORDER_CREATED` events from **RabbitMQ** to create shipments automatically.

## Tech Stack
- Python 3.11
- FastAPI 0.111, Uvicorn
- SQLAlchemy 2.0 + PyMySQL
- pika (RabbitMQ client)
- pydantic-settings

## Folder Structure
```
shipping/
├── app/
│   ├── main.py             # FastAPI entry point + lifespan
│   ├── config.py           # Pydantic settings
│   ├── database.py         # SQLAlchemy engine/session
│   ├── messaging.py        # RabbitMQ consumer (ORDER_CREATED)
│   ├── middleware.py       # Request logging
│   ├── models/
│   │   └── shipment.py     # ORM model
│   ├── schemas/
│   │   └── shipment.py     # Pydantic schemas
│   ├── services/
│   │   └── shipment_service.py
│   └── routes/
│       ├── shipping.py     # CRUD endpoints
│       └── health.py
├── requirements.txt
├── Dockerfile
└── .env.example
```

## Environment Variables
| Variable            | Default       | Description                  |
|---------------------|---------------|------------------------------|
| `APP_ENV`           | development   | Environment                  |
| `PORT`              | 8080          | HTTP server port             |
| `MYSQL_HOST`        | localhost     | MySQL host                   |
| `MYSQL_PORT`        | 3306          | MySQL port                   |
| `MYSQL_USER`        | roboshop      | MySQL user                   |
| `MYSQL_PASSWORD`    | roboshop123   | MySQL password               |
| `MYSQL_DB`          | roboshop      | MySQL database               |
| `RABBITMQ_HOST`     | localhost     | RabbitMQ host                |
| `RABBITMQ_PORT`     | 5672          | RabbitMQ port                |
| `RABBITMQ_USER`     | guest         | RabbitMQ user                |
| `RABBITMQ_PASSWORD` | guest         | RabbitMQ password            |

## Build & Run

### Local
```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8080
```

### Docker
```bash
docker build -t roboshop-shipping .
docker run --rm -p 8080:8080 \
  -e MYSQL_HOST=mysql -e RABBITMQ_HOST=rabbitmq \
  roboshop-shipping
```

## API Endpoints
| Method | Path                       | Description                |
|--------|----------------------------|----------------------------|
| POST   | `/shipping/`               | Create shipment            |
| GET    | `/shipping/`               | List shipments (paged)     |
| GET    | `/shipping/{id}`           | Get shipment by id         |
| PUT    | `/shipping/{id}`           | Update shipment            |
| DELETE | `/shipping/{id}`           | Delete shipment            |
| GET    | `/health`                  | Health check               |

## Async Events
The service subscribes to the `order.events` topic exchange with routing key `ORDER_CREATED` on queue `shipping.order-created`. On each event a shipment is auto-created.
