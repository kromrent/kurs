# Restaurant Booking Course Project

Course project based on the task from the photos:

- web application
- PostgreSQL
- Java 17 + Spring Boot + Spring Data + Spring Security
- Angular
- subject area: restaurant table booking

## Project structure

- `backend` - REST API on Spring Boot
- `frontend` - SPA on Angular
- `docker-compose.yml` - PostgreSQL for local launch

## Domain model

The application implements the entities from the task:

- `Restaurant`
- `DiningTable`
- `Client`
- `Dish`
- `Reservation`

Relationships:

- one restaurant has many tables
- one restaurant has many dishes
- one client has many reservations
- one table has many reservations
- one reservation can include many dishes

## Backend features

- JWT authentication and authorization
- roles: `ADMIN`, `MANAGER`, `CLIENT`
- public restaurant catalog
- client registration and login
- table reservation with conflict check by date and time
- pre-ordering dishes inside reservation
- admin/manager catalog management
- reservation status management
- demo data seeding on first startup

## Frontend features

- restaurant catalog page
- restaurant details page with booking form
- login and registration
- personal reservations page
- admin panel for restaurants, tables, dishes and reservation statuses

## Demo accounts

Created automatically on backend startup:

- `admin` / `admin123`
- `manager` / `manager123`
- `anna@example.com` / `client123`
- `ivan@example.com` / `client123`

## Run PostgreSQL

```bash
docker compose up -d
```

Database settings by default:

- database: `restaurant_booking`
- username: `postgres`
- password: `postgres`

## Run backend

Requirements:

- Java 17+
- Maven installed in the system

Start from the `backend` folder:

```bash
mvn spring-boot:run
```

Maven will install the required Node/npm version, run `npm install`, build Angular and place the frontend into Spring Boot static resources. The whole application then runs on one port:

```text
http://localhost:8080
```

If the frontend was already built and you need to start only the backend, use:

```bash
mvn spring-boot:run -Dskip.frontend=true
```

## Run backend tests

Start from the `backend` folder:

```bash
mvn test -Dskip.frontend=true
```

The tests cover registration validation, authentication service logic, JWT creation, reservation business rules and restaurant image storage.

Optional environment variables:

- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`
- `JWT_SECRET`
- `JWT_EXPIRATION_MS`
- `CORS_ALLOWED_ORIGINS`

## Run frontend in development mode

Start from the `frontend` folder:

```bash
npm install
npm start
```

Frontend development server runs on `http://localhost:4200` and proxies API requests to the backend. This mode is optional; the main application build is handled by Maven and runs on `http://localhost:8080`.

## Main REST endpoints

Public:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/restaurants`
- `GET /api/restaurants/{id}`

Client:

- `GET /api/reservations/my`
- `POST /api/reservations`
- `PATCH /api/reservations/{id}/cancel`

Admin or manager:

- `POST /api/admin/restaurants`
- `PUT /api/admin/restaurants/{id}`
- `DELETE /api/admin/restaurants/{id}`
- `POST /api/admin/restaurants/{id}/tables`
- `PUT /api/admin/tables/{id}`
- `DELETE /api/admin/tables/{id}`
- `POST /api/admin/restaurants/{id}/dishes`
- `PUT /api/admin/dishes/{id}`
- `DELETE /api/admin/dishes/{id}`
- `GET /api/admin/reservations`
- `PATCH /api/admin/reservations/{id}/status`

## Notes

- Angular project files were created manually; Maven installs frontend dependencies automatically before the backend starts.
