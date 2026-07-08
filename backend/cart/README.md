# Cart Service

Java 17 / Spring Boot microservice that manages per-user shopping carts stored in **Redis**.

## Tech Stack
- Java 17, Spring Boot 3.2
- Spring Data Redis (with Jackson JSON serializer)
- RestTemplate for catalogue lookups

## Folder Structure
```
cart/
├── src/main/java/com/roboshop/cart/
│   ├── CartApplication.java
│   ├── controller/CartController.java
│   ├── service/CartService.java
│   ├── model/{Cart.java, CartItem.java}
│   ├── dto/{CartItemRequest.java, ApiResponse.java}
│   ├── client/CatalogueClient.java
│   ├── config/{RedisConfig.java, HttpClientConfig.java}
│   ├── exception/GlobalExceptionHandler.java
│   └── middleware/RequestLoggingFilter.java
├── src/main/resources/application.yml
├── pom.xml
├── Dockerfile
└── .env.example
```

## Environment Variables
| Variable         | Default                       | Description              |
|------------------|-------------------------------|--------------------------|
| `PORT`           | `8080`                        | HTTP server port         |
| `REDIS_HOST`     | `localhost`                   | Redis host               |
| `REDIS_PORT`     | `6379`                        | Redis port               |
| `CATALOGUE_URL`  | `http://catalogue:8080`       | Catalogue base URL       |

## Build & Run
```bash
./mvnw clean package
java -jar target/cart.jar
```

## API Endpoints
| Method | Path                                  | Description           |
|--------|---------------------------------------|-----------------------|
| GET    | `/cart/{userId}`                      | Get user's cart       |
| POST   | `/cart/{userId}/items`                | Add an item           |
| PUT    | `/cart/{userId}/items/{productId}`    | Update item quantity  |
| DELETE | `/cart/{userId}/items/{productId}`    | Remove an item        |
| DELETE | `/cart/{userId}`                      | Clear cart            |
| GET    | `/cart/health`                        | Health check          |
