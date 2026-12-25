# Car Lot: Car Sales & Rental Management

A full-stack management system for a used-car dealership that **sells and rents** cars: inventory, customers, cash and installment sales, rentals, payments, expenses, staff accounts and a decision-oriented dashboard.

Arabic-first (RTL) interface with a complete French translation, built for a real small business in Mauritania.

![Dashboard](car-lot/docs/screenshots/dashboard.png)

## Repository layout

| Folder | What it is | Stack |
|---|---|---|
| [`car-lot/`](car-lot) | REST API | Java 21 · Spring Boot 4 · Spring Security + JWT · JPA / Hibernate · Flyway · MySQL |
| [`car-lot-frontend/`](car-lot-frontend) | Web client | React 19 · TypeScript · Vite · i18next · Chart.js |

**Full documentation, all screenshots, business rules and the API reference: [car-lot/README.md](car-lot/README.md).**

## Highlights

- Cash and **installment** sales with deposits, refunds, overdue detection and a remaining balance always computed on the server.
- Rentals with a server-calculated return: days, damage and missing fuel.
- **Concurrency-safe payments** (`SELECT … FOR UPDATE`) and optimistic locking (`@Version`) on cars.
- JWT authentication with `OWNER` / `WORKER` roles, and private storage for customer ID documents.
- Multi-criteria search and pagination on every list (JPA Specifications), with a schema versioned by Flyway.
- Dashboard: monthly money compared with last month, a "needs action today" list, and charts.

| Cars | Sale details | French version |
|---|---|---|
| ![Cars](car-lot/docs/screenshots/cars.png) | ![Sale](car-lot/docs/screenshots/sale-details.png) | ![Français](car-lot/docs/screenshots/fr-dashboard.png) |

## Quick start

```bash
# Backend: http://localhost:8080
cd car-lot
cp src/main/resources/secrets.properties.example src/main/resources/secrets.properties   # fill in your values
./mvnw spring-boot:run

# Frontend: http://localhost:5173
cd ../car-lot-frontend
npm install
npm run dev
```

Requires Java 21, Node.js 20+ and MySQL or MariaDB. Details are in the [backend README](car-lot/README.md#getting-started).

## Author

**Sidaty Cherif Ahmed**: designed and built the backend and the frontend.
