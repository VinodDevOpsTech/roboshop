# User Service

Java 17 / Spring Boot microservice that manages RoboShop users, authentication, and JWT-based sessions. Uses **MongoDB** for persistence and **Redis** for session caching.

## Tech Stack
- Java 17, Spring Boot 3.2
- Spring Data MongoDB, Spring Data Redis, Spring Security
- JWT (jjwt 0.12.x)
- BCrypt password hashing

## Folder Structure
```
user/
├── src/main/java/com/roboshop/user/
│   ├── UserApplication.java
│   ├── controller/UserController.java
│   ├── service/UserService.java
│   ├── model/User.java
│   ├── repository/UserRepository.java
│   ├── dto/{UserRequest, LoginRequest, UserResponse, ApiResponse}.java
│   ├── security/{JwtService, SecurityConfig}.java
│   ├── exception/{UserNotFoundException, AuthenticationException, GlobalExceptionHandler}.java
│   ├── config/RedisConfig.java
│   └── middleware/RequestLoggingFilter.java
├── src/main/resources/application.yml
├── pom.xml
├── Dockerfile
└── .env.example
```

## Environment Variables
| Variable           | Default                                | Description                |
|--------------------|----------------------------------------|----------------------------|
| `PORT`             | `8080`                                 | HTTP server port           |
| `MONGO_URL`        | `mongodb://localhost:27017/roboshop`   | MongoDB connection         |
| `REDIS_HOST`       | `localhost`                            | Redis host                 |
| `REDIS_PORT`       | `6379`                                 | Redis port                 |
| `JWT_SECRET`       | dev placeholder                        | HMAC signing secret (>=32B)|
| `JWT_EXPIRATION_MS`| `86400000`                             | Token lifetime in ms       |

## Build & Run
```bash
./mvnw clean package
java -jar target/user.jar
```

## API Endpoints
| Method | Path             | Description                  |
|--------|------------------|------------------------------|
| POST   | `/register`      | Register a new user          |
| POST   | `/login`         | Authenticate, returns JWT    |
| GET    | `/users/{id}`    | Get user profile             |
| PUT    | `/users/{id}`    | Update user profile          |
| DELETE | `/users/{id}`    | Delete user                  |
| GET    | `/health`        | Health check                 |
