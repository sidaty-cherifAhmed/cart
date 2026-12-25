# Car Lot: Car Sales & Rental Management

A full-stack management system for a used-car dealership that **sells and rents** cars: inventory, customers, cash and installment sales, rentals, payments, expenses, staff accounts and a decision-oriented dashboard.

Built for a real small business in Mauritania, so the interface is **Arabic-first (RTL)** with a full **French** translation, and amounts are in **MRU (ouguiya)**.

![Dashboard](docs/screenshots/dashboard.png)

| | |
|---|---|
| **Backend** | Java 21 · Spring Boot 4 · Spring Security + JWT · Spring Data JPA (Hibernate) · Flyway · MySQL / MariaDB · Maven |
| **Frontend** | React 19 · TypeScript · Vite · React Router · i18next (Arabic / French) · Chart.js · lucide-react |
| **Folders** | `car-lot/` (REST API, this folder) · [`car-lot-frontend/`](../car-lot-frontend) (web client) |

---

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Architecture](#architecture)
- [Technical highlights](#technical-highlights)
- [Business rules](#business-rules)
- [API overview](#api-overview)
- [Getting started](#getting-started)
- [Known limitations](#known-limitations)

---

## Features

**Inventory**
- Cars with brand, model, year, mileage, fuel, transmission, plate, VIN, color, arrival date and notes.
- Each car is offered **for sale, for rent, or both**, with an asking price and/or a daily rate.
- Status lifecycle: `AVAILABLE`, `RESERVED`, `RENTED`, `MAINTENANCE`, `SOLD`. Sales and rentals drive it automatically; staff can only set `AVAILABLE` and `MAINTENANCE` by hand.
- Up to 10 photos per car, with reordering and a cover photo.

**Customers**
- Contact details, ID number and driving license number (phone number is unique).
- ID card and license photos stored in a **private folder** that is never publicly served.
- **Blacklist** with a mandatory reason, shown as a warning everywhere the customer appears.
- History of each customer's purchases and rentals.

**Sales**
- Cash or **installment** sales. A sale starts as a reservation (`RESERVED`), which takes the car off the market.
- Payments: deposit, down payment, installment, full payment and refund, by cash, Bankily, Masrvi, Sedad, bank transfer or other. Electronic methods require a reference.
- Live remaining balance, a balance due date for installments, and overdue detection.
- A sale can only be **completed** once fully paid, and only **cancelled** after any money paid has been refunded.

**Rentals**
- Open a rental with the daily rate, start mileage, expected return date and fuel level.
- **Return** a car by entering the return time, mileage, fuel, damage costs and notes. The server computes the days and the final total.
- Overdue rentals are flagged with how many days late they are.

**Money**
- A single payments ledger with filters by type, method and date (owner only in the interface).
- Expenses per car (repair, washing, papers, insurance, broker commission, other) with a running total.

**Dashboard**
- This month's income, expenses, net result and money still owed, each compared with last month.
- **"Needs action today"**: cars not returned, payments waiting, overdue installments, and reservations blocking a car for too long.
- Charts: money over six months, daily income, sales per month, expenses by category, and stock by status.
- Stock value for sale, rental fleet usage, and **old stock** (available cars waiting more than 60 days).
- Thresholds such as the reservation limit and old-stock age are set in configuration, not code.

**Team & security**
- Two roles: `OWNER` (full access) and `WORKER` (day-to-day operations).
- The owner creates accounts, resets passwords and activates or deactivates staff. At least one active owner must always remain.
- Login by phone number and password. Each user can change their own password.

---

## Screenshots

All data shown is demo data. Phone numbers are masked.

### Login
Phone number and password, with an Arabic/French switch available before login.

![Login](docs/screenshots/login.png)

### Dashboard
The owner's daily overview: key numbers for the month compared with last month, a to-do list of what needs attention today, and charts. Each chart can switch to a table view.

![Dashboard](docs/screenshots/dashboard.png)

### Cars
Searchable, sortable and paginated inventory with filters by status and purpose (sale or rent). The card shows the asking price and/or the daily rate. A list view is also available.

![Cars](docs/screenshots/cars.png)

### Add a car
Photos are optional and can be added later. Only brand and model are required.

![Add a car](docs/screenshots/car-add.png)

### Car details
Photo gallery, full specifications, the car's current sale or rental, and the money spent on it.

![Car details](docs/screenshots/car-details.png)

### Customers
Search by name, phone or ID number. Blacklisted customers stand out in red with the reason.

![Customers](docs/screenshots/customers.png)

### Customer details
Contact and identity details, purchases, rentals and the private ID/license documents.

![Customer details](docs/screenshots/customer-details.png)

### Sales
Every sale with its status, payment terms and a progress bar showing how much has been paid.

![Sales](docs/screenshots/sales.png)

### New sale (reservation)
Pick a car and a customer and choose cash or installments. If the price is left empty, the car's asking price is used.

![New sale](docs/screenshots/sale-reserve.png)

### Sale details
Remaining balance, overdue warning and the payment history. The **Complete** and **Cancel** buttons explain why they are disabled. Here the sale is not fully paid yet, and the customer must be refunded before the sale can be cancelled.

![Sale details](docs/screenshots/sale-details.png)

### Rentals
Active, overdue, to-be-paid, closed and cancelled rentals.

![Rentals](docs/screenshots/rentals.png)

### Rental details
An overdue rental: days so far and cost so far are computed live.

![Rental details](docs/screenshots/rental-details.png)

### Return a car
Return time, mileage (cannot be lower than at the start), fuel, damage and missing fuel to charge. A preview of the total is shown; the server computes and stores the final amount.

![Return a car](docs/screenshots/rental-return.png)

### Payments (owner)
The full ledger of incoming payments and refunds across sales and rentals.

![Payments](docs/screenshots/payments.png)

### Expenses
Spending per car and per category, with the filtered total.

![Expenses](docs/screenshots/expenses.png)

### Team (owner)
Staff accounts with role and status. The owner can activate or deactivate workers.

![Team](docs/screenshots/team.png)

### My account
Profile and password change.

![Account](docs/screenshots/account.png)

### French version
The whole interface is translated, and the layout switches from right-to-left to left-to-right.

| Dashboard | Cars | Sale details |
|---|---|---|
| ![Tableau de bord](docs/screenshots/fr-dashboard.png) | ![Voitures](docs/screenshots/fr-cars.png) | ![Vente](docs/screenshots/fr-sale-details.png) |

---

## Architecture

```
┌──────────────────────────┐        JSON over HTTP        ┌──────────────────────────────────────┐
│  car-lot-frontend        │  ─────────────────────────▶  │  car-lot (Spring Boot REST API)      │
│  React + TypeScript      │   Authorization: Bearer JWT   │                                      │
│  i18next (ar / fr, RTL)  │  ◀─────────────────────────  │  controller → service → repository   │
└──────────────────────────┘                               │        │          │                  │
                                                           │       DTO      JPA entities          │
                                                           └────────┬─────────────────────────────┘
                                                                    │ Flyway migrations
                                                              ┌─────▼──────┐   uploads/          (public car photos)
                                                              │  MySQL /   │   uploads-private/  (customer documents)
                                                              │  MariaDB   │
                                                              └────────────┘
```

Backend packages (`com.carlot.car_lot`):

| Package | Role |
|---|---|
| `controller` | REST endpoints: request validation and HTTP status codes only |
| `service` | Business rules and transactions |
| `repository` | Spring Data JPA repositories, JPA Specifications for filtering |
| `entity` / `enums` | JPA model and statuses |
| `dto` / `mapper` | Request and response objects, kept separate from entities |
| `security` / `config` | JWT filter, Spring Security, CORS, static file serving |
| `exception` | Custom exceptions and a global `@RestControllerAdvice` that returns consistent errors |

---

## Technical highlights

- **Safe concurrent payments.** Before a payment is recorded, the sale or rental row is locked with `SELECT … FOR UPDATE`. Two cashiers paying the same sale at the same moment cannot exceed the remaining balance. The query is plain SQL on purpose: Hibernate's `@Lock` generates `for update of s1_0`, which MariaDB rejects.
- **Optimistic locking on cars.** `@Version` on `Car` stops two users from overwriting each other's changes, for example selling a car that was just rented.
- **Server-side money.** Totals, remaining balances, rental days and the final rental cost are always computed by the server with `BigDecimal`. The client only shows a preview.
- **Stateless JWT auth** (jjwt, HS256) with role-based rules (`@EnableMethodSecurity` and `@PreAuthorize`), consistent 401/403 JSON errors, and a configurable CORS allow-list.
- **Upload hardening.** Only JPG/PNG/WEBP files are accepted, and the file's real content is checked against its declared type. Files get random UUID names. Customer ID and license photos live outside the public folder and are served only to logged-in users.
- **Dynamic filtering and pagination.** Every list (cars, customers, sales, rentals, payments, expenses, users) supports multi-criteria search, date and amount ranges, and whitelisted sort fields, built with **JPA Specifications**.
- **Versioned schema.** The database is managed only by **Flyway** (`ddl-auto=none`), with migrations V1–V3.
- **Translated server errors.** The frontend maps backend error messages to Arabic and French keys, so validation errors are shown in the user's language.
- **Configurable thresholds** (`app.dashboard.*`) let the owner tune when the dashboard raises a warning without changing code.

---

## Business rules

Some of the rules the service layer enforces:

| Area | Rule |
|---|---|
| Sale | A car offered for rent only cannot be sold, and a car for sale only cannot be rented. |
| Sale | Only a `RESERVED` sale can be edited, completed or cancelled. |
| Sale | A sale must be **fully paid** before it is completed. |
| Sale | The price cannot be lowered below the money already paid. |
| Payment | A payment cannot exceed the remaining balance, and a refund cannot exceed what was paid. |
| Payment | Electronic payments require a reference; cash payments have none. `RENTAL_FEE` is for rentals only. |
| Rental | Return time cannot be before start time, and end mileage cannot be lower than start mileage. |
| Rental | Only an `ACTIVE` rental can be edited, returned, closed or cancelled. |
| Customer | A reason is required to blacklist a customer. |
| Team | You cannot deactivate yourself, and at least one active owner must remain. |

---

## API overview

All endpoints are under `/api` and require `Authorization: Bearer <token>`, except `POST /api/auth/login`.

| Resource | Endpoints |
|---|---|
| Auth | `POST /auth/login` · `GET /auth/me` |
| Cars | `GET` / `POST /cars` · `GET` / `PUT` / `DELETE /cars/{id}` · `PATCH /cars/{id}/status` |
| Car photos | `POST /cars/{carId}/photos` · `PUT /cars/{carId}/photos/order` · `DELETE /cars/{carId}/photos/{photoId}` |
| Customers | `GET` / `POST /customers` · `GET` / `PUT` / `DELETE /customers/{id}` · `PATCH /customers/{id}/blacklist` · `GET` / `PUT` / `DELETE /customers/{id}/documents/{type}` |
| Sales | `GET` / `POST /sales` · `GET` / `PUT /sales/{id}` · `PATCH /sales/{id}/complete` · `PATCH /sales/{id}/cancel` |
| Sale payments | `GET` / `POST /sales/{saleId}/payments` |
| Rentals | `GET` / `POST /rentals` · `GET` / `PUT /rentals/{id}` · `PATCH /rentals/{id}/return` · `PATCH /rentals/{id}/close` · `PATCH /rentals/{id}/cancel` |
| Rental payments | `GET` / `POST /rentals/{rentalId}/payments` |
| Payments | `GET /payments` |
| Expenses | `GET` / `POST /expenses` · `GET /expenses/total` · `GET` / `PUT` / `DELETE /expenses/{id}` |
| Dashboard | `GET /dashboard/stock` · `/trends` · `/money` · `/attention` |
| Users | `GET` / `POST /users` · `GET` / `PUT /users/{id}` · `PATCH /users/{id}/active` · `PATCH /users/{id}/password` · `PUT /users/me/password` |

List endpoints accept `page`, `size`, `sort` and resource-specific filters, and return a page object.

---

## Getting started

### Prerequisites
- Java 21
- Node.js 20+
- MySQL 8 or MariaDB 10.4+ (XAMPP works)

### 1. Backend

```bash
git clone https://github.com/sidaty-cherifAhmed/cart.git
cd cart/car-lot
```

Secrets are kept out of git. Create your own secrets file from the template:

```bash
cp src/main/resources/secrets.properties.example src/main/resources/secrets.properties
```

Then fill in:

| Property | Purpose |
|---|---|
| `app.jwt.secret` | HS256 signing key, at least 32 characters (`openssl rand -base64 48`) |
| `app.owner.full-name`, `app.owner.phone`, `app.owner.password` | First owner account, created automatically when the users table is empty |

On a server you can skip the file and set environment variables instead: `JWT_SECRET`, `OWNER_NAME`, `OWNER_PHONE`, `OWNER_PASSWORD`. Other optional variables: `CORS_ORIGINS` (allowed frontend origins), `UPLOAD_DIR` and `PRIVATE_UPLOAD_DIR` (folders for car photos and private customer documents).

The database connection is set in `spring.datasource.*` (default: `localhost:3306/car_lot`, user `root`, created automatically).

```bash
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
```

Flyway creates the schema on first start. The API runs on **http://localhost:8080**.

### 2. Frontend

```bash
cd ../car-lot-frontend
npm install
npm run dev
```

Open **http://localhost:5173** and log in with the owner phone and password. To point to another API, set `VITE_API_URL` in a `.env.local` file.

### 3. Demo data (optional)

To fill the dashboard with realistic sample data:

```bash
mysql -u root car_lot < demo-data/dashboard-demo.sql
```

Every demo row is marked `DEMO` and can be removed with `demo-data/dashboard-demo-cleanup.sql`.

---

## Known limitations

Honest notes on what I would improve next:

- **Tests.** There is no automated test suite yet. Next steps are unit tests for the payment and rental-cost rules, and integration tests with Testcontainers for the locking behaviour.
- **Owner-only screens.** The payments ledger is restricted to the owner in the interface, but `GET /api/payments` is open to any logged-in user. It should also get `@PreAuthorize("hasRole('OWNER')")`.
- **Token storage.** The JWT is kept in `localStorage`; an HttpOnly cookie would be safer against XSS.
- **Deployment.** No Docker setup or CI pipeline yet.

---

## Author

**Sidaty Cherif Ahmed**: designed and built the backend and the frontend.

Demo car photos come from Wikimedia Commons (Creative Commons licences) and are used for illustration only.
