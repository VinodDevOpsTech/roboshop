# Catalogue Service

Java 17 / Spring Boot microservice that manages the RoboShop product catalog backed by **MongoDB**.

## Tech Stack
- Java 17
- Spring Boot 3.2 (Web, Data MongoDB, Validation, Actuator)
- Lombok
- Maven

## Folder Structure
```
catalogue/
├── src/main/java/com/roboshop/catalogue/
│   ├── CatalogueApplication.java
│   ├── controller/ProductController.java
│   ├── service/ProductService.java
│   ├── model/Product.java
│   ├── repository/ProductRepository.java
│   ├── dto/{ApiResponse.java, ProductRequest.java}
│   ├── exception/{ProductNotFoundException.java, GlobalExceptionHandler.java}
│   ├── config/{MongoConfig.java, CorsConfig.java}
│   ├── validation/{PositiveOrZero.java, PositiveOrZeroValidator.java}
│   └── middleware/RequestLoggingFilter.java
├── src/main/resources/application.yml
├── pom.xml
├── Dockerfile
└── .env.example
```

## Environment Variables
| Variable        | Default                                | Description                |
|-----------------|----------------------------------------|----------------------------|
| `PORT`          | `8080`                                 | HTTP server port           |
| `MONGO_URL`     | `mongodb://localhost:27017/roboshop`   | MongoDB connection string  |

## Build & Run

### Local
```bash
./mvnw clean package
java -jar target/catalogue.jar
```

### Docker
```bash
docker build -t roboshop-catalogue .
docker run --rm -p 8080:8080 \
  -e MONGO_URL=mongodb://mongodb:27017/roboshop \
  roboshop-catalogue
```

## API Endpoints
| Method | Path                | Description                |
|--------|---------------------|----------------------------|
| GET    | `/products`         | List all products          |
| GET    | `/products/{id}`    | Get product by id          |
| POST   | `/products`         | Create product             |
| PUT    | `/products/{id}`    | Update product             |
| DELETE | `/products/{id}`    | Delete product             |
| GET    | `/products/health`  | Health check               |
| GET    | `/actuator/health`  | Spring Boot actuator check |
