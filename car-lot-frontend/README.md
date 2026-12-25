# Car Lot: Web Client

The React + TypeScript frontend of **Car Lot**, a management system for a used-car dealership that sells and rents cars. It talks to the Spring Boot REST API in [`../car-lot`](../car-lot).

> The [backend README](../car-lot/README.md) has the full feature list, all screenshots, business rules and API reference.

**Arabic-first (RTL) with a complete French translation.** The layout mirrors automatically when the language changes.

| Arabic (RTL) | French (LTR) |
|---|---|
| ![Dashboard in Arabic](docs/screenshots/dashboard.png) | ![Dashboard in French](docs/screenshots/fr-dashboard.png) |

---

## Tech stack

| | |
|---|---|
| UI | React 19 · TypeScript · Vite |
| Routing | React Router |
| HTTP | Axios with request/response interceptors |
| i18n | i18next + react-i18next (Arabic, French) |
| Charts | Chart.js + react-chartjs-2 |
| Icons & fonts | lucide-react · Archivo and Noto Sans Arabic (variable fonts) |
| Linting | Oxlint |

No UI component library: the design system (inputs, selects, date and time pickers, segmented controls, search pickers, dialogs) is built in `src/ui`.

---

## Screens

| Area | Routes |
|---|---|
| Dashboard | `/` |
| Cars | `/cars`, `/cars/new`, `/cars/:id` |
| Customers | `/customers`, `/customers/:id` |
| Sales | `/sales`, `/sales/new`, `/sales/:id` |
| Rentals | `/rentals`, `/rentals/new`, `/rentals/:id`, `/rentals/:id/return` |
| Payments (owner only) | `/payments` |
| Expenses | `/expenses` |
| Team | `/team`, `/team/:id` |
| Account | `/account` |

| Cars | Sale details |
|---|---|
| ![Cars](docs/screenshots/cars.png) | ![Sale details](docs/screenshots/sale-details.png) |

---

## How it works

- **Authentication.** `AuthContext` keeps the logged-in user; the session (JWT and user) is stored in `localStorage`. An Axios request interceptor attaches `Authorization: Bearer <token>` to every call. When a request carrying a token gets a `401`, the session is cleared and the user goes back to the login page.
- **Role-aware UI.** An `OwnerOnly` route guard and conditional buttons hide owner features (payments ledger, team management) from workers.
- **Error handling.** The response interceptor turns every failure into a typed `ApiError`, including errors returned for file (blob) downloads. Known backend messages are mapped to translation keys, so server validation errors appear in Arabic or French.
- **Data hooks.** One hook per resource (`useCar`, `useSale`, `useRental`, …) plus a generic `useLoad`. `useDebounce` handles search-as-you-type.
- **Forms.** Each form has a matching helper in `src/utils/*Form.ts` that holds validation and the conversion to the API's request shape, so components stay small.
- **Money preview, server truth.** Screens such as the rental return show a live estimate, but the amounts that count are always the ones computed and returned by the API.
- **Dashboard charts.** Shared Chart.js setup in `src/charts` (palette, number formatting, value labels, a crosshair plugin). Every chart card can switch to a table view.

---

## Project structure

```
src/
├── api/          Axios client and one module per resource (cars, sales, rentals, …)
├── auth/         AuthContext and session storage
├── charts/       Chart.js setup, palette, formatting and plugins
├── components/   Feature components (cards, filters, forms, dashboard sections, layout)
├── hooks/        Data-loading and utility hooks
├── i18n/         ar.json, fr.json, server message mapping
├── pages/        One component per route
├── types/        TypeScript types matching the API DTOs
├── ui/           Reusable form controls and pickers
└── utils/        Formatting and form helpers per resource
```

---

## Getting started

Requires Node.js 20+ and the backend running (default `http://localhost:8080`).

```bash
npm install
npm run dev       # http://localhost:5173
```

To use another API address, create `.env.local`:

```
VITE_API_URL=http://localhost:8080
```

Other scripts:

```bash
npm run build     # type-check (tsc) and production build into dist/
npm run preview   # serve the production build
npm run lint      # Oxlint
```

---

## Author

**Sidaty Cherif Ahmed**
