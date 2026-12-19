# ERZA - Medical Laboratory Management System

ERZA is a web application for a clinical laboratory. It follows a specimen from the physician's test
request to the signed patient report and the settled invoice, and it gives each member of staff a screen
that contains only the work that role performs.

The project is a client-server application with two clearly separated halves:

```
erza/
  server/   Node.js + Express REST API, SQLite database
  client/   React single page application (built with Vite)
```

---

## 1. Features

| Role | What they can do |
| --- | --- |
| **Reception** | Register and search patients, create an order from a written request, register specimen collection, record payments, follow the outstanding balance |
| **Laboratory technician** | Receive specimens in the laboratory, work from a priority-ordered worklist, enter the measured value of every analyte |
| **Pathologist (doctor / administrator)** | Request tests, review results against their reference ranges, verify and release the report, maintain the test catalogue |

Core workflow:

```
doctor requests tests  ->  patient arrives  ->  sample registered and tracked
   ->  technician enters results  ->  report generated  ->  payment recorded
```

Every step is an explicit state on the order (`requested`, `collected`, `in_process`, `resulted`,
`verified`) and the server refuses any transition that is not allowed from the current state.

Other features:

- Unique medical record numbers (`MRN-YYYY-NNNN`) and accession numbers (`ACC-YYYY-NNNN`) for specimens.
- One specimen record per specimen type, so several tests that share a blood draw share one tube.
- Automatic comparison of every value with its reference range and an `N / H / L / A` flag.
- Printable A4 patient report with the laboratory header, the results and the signature block.
- Invoices with partial payments and a derived status (`Unpaid`, `Partially Paid`, `Paid`).
- Realistic demonstration data created automatically on first start.

---

## 2. Requirements

- Node.js 18 or later (https://nodejs.org)
- npm (installed with Node.js)

No database server is required: the database is a single file created on first start.

---

## 3. Quick start

```bash
npm install        # server dependencies, then installs and builds the React client
npm start          # http://localhost:3000
```

`npm install` runs the client build automatically (postinstall). Run `npm run build` again whenever the
client source changes.

On the first start the server creates `data/erza.db`, applies the schema and loads the demonstration
data. Open <http://localhost:3000> and sign in with one of the accounts below (the sign-in screen also
offers one-click buttons for them).

| Username | Password | Role |
| --- | --- | --- |
| `reception` | `reception123` | Receptionist |
| `lab` | `lab123` | Laboratory technician |
| `doctor` | `doctor123` | Pathologist / administrator |

To rebuild the demonstration database at any time:

```bash
npm run seed
```

### Development

Two terminals:

```bash
npm run dev:server     # API on http://localhost:3000
npm run dev:client     # Vite dev server on http://localhost:5173, proxies /api to port 3000
```

### Opening the project in VS Code

1. Unzip the folder and open the `code` folder in VS Code (File > Open Folder).
2. Open a terminal in VS Code (Terminal > New Terminal) and run `npm install` once.
3. Run `npm start` and open <http://localhost:3000>.

Everything the project needs is inside the folder: the server source, the client source, the fonts, the
images and the lock files that pin the exact dependency versions. `node_modules`, the built client
(`client/dist`) and the database file are generated locally and are not part of the folder.

---

## 4. Project structure

```
server/
  server.js             entry point: seed the database if empty, then listen
  src/config.js         port, data directory and session settings from the environment
  src/db.js             connection, query helpers, transaction helper
  src/schema.sql        13 tables with constraints and indexes
  src/seed.js           demonstration data (18 patients, 16 tests, 28 orders)
  src/auth.js           password hashing, sessions, role middleware
  src/http.js           validation helper, numbering, audit helper
  src/app.js            Express application, API mounting, static hosting of the client
  src/routes/
    auth.js             sign in, sign out, current user
    dashboard.js        daily indicators and worklists
    patients.js         patient index and registration
    catalog.js          test catalogue, referring doctors, staff accounts
    orders.js           order lifecycle: create, collect, receive, results, verify, report
    billing.js          invoices and payments
    lab.js              specimen register, technician worklist, released reports
client/
  src/App.jsx           routes and role guards
  src/api.js            fetch wrapper, error handling, formatting helpers
  src/auth.jsx          session context
  src/components/       layout, cards, badges, timeline
  src/pages/            13 screens
  src/styles.css        the complete visual language
data/erza.db          created and seeded automatically
```

---

## 5. API contract

All endpoints return JSON. Except for `/api/health` and `/api/auth/login`, every request must carry the
header `Authorization: Bearer <token>` (the token is returned by the sign-in endpoint and is also accepted
as an httpOnly cookie).

| Method | Endpoint | Roles | Description |
| --- | --- | --- | --- |
| GET | `/api/health` | public | Liveness check |
| POST | `/api/auth/login` | public | `{ username, password }` -> `{ token, user }` |
| POST | `/api/auth/logout` | all | Invalidate the session |
| GET | `/api/auth/me` | all | Profile of the signed-in user |
| GET | `/api/dashboard/summary` | all | Indicators, weekly volume, worklists |
| GET | `/api/patients?q=` | all | Search the patient index |
| POST | `/api/patients` | reception, doctor | Register a patient |
| GET | `/api/patients/:id` | all | Patient profile and visit history |
| GET | `/api/catalog/tests` | all | Test catalogue with analytes and reference ranges |
| POST | `/api/catalog/tests` | doctor | Add a test |
| GET | `/api/catalog/doctors` | all | Referring physicians |
| GET | `/api/catalog/users` | doctor | Staff accounts |
| GET | `/api/orders?status=&q=` | all | List orders |
| POST | `/api/orders` | reception, doctor | `{ patient_id, doctor_id, test_ids[], priority, clinical_notes }` |
| GET | `/api/orders/:id` | all | Order with items, results, specimens and invoice |
| POST | `/api/orders/:id/collect` | reception, technician | Register specimen collection |
| POST | `/api/orders/:id/receive` | technician, doctor | Accept specimens in the laboratory |
| POST | `/api/orders/:id/results` | technician | `{ items: [{ item_id, values: [{ analyte_id, value }] }] }` |
| POST | `/api/orders/:id/verify` | doctor | Verify and release |
| GET | `/api/orders/:id/report` | all | Report data (verified orders only) |
| GET | `/api/lab/samples?status=` | all | Specimen register |
| GET | `/api/lab/worklist` | all | Orders waiting for result entry |
| GET | `/api/lab/reports?q=` | all | Released reports |
| GET | `/api/billing/summary` | all | Billed, collected and outstanding totals |
| GET | `/api/billing/invoices?status=&q=` | all | Invoice list |
| GET | `/api/billing/invoices/:id` | all | Invoice with its payments |
| POST | `/api/billing/invoices/:id/payments` | reception, doctor | `{ amount, method, reference }` |

Status codes: `200` read, `201` created, `204` no content, `401` missing or invalid session, `403` role not
allowed, `404` unknown resource, `409` transition not allowed in the current state, `422` validation error
(the response carries a `fields` map), `500` unexpected server error.

---

## 6. Data model

Thirteen tables: `users`, `sessions`, `patients`, `doctors`, `tests`, `analytes`, `orders`, `order_items`,
`samples`, `results`, `invoices`, `payments`, `audit_log`.

```
patients 1---* orders *---1 doctors
orders   1---* order_items *---1 tests 1---* analytes
orders   1---* samples
order_items 1---* results *---1 analytes
orders   1---1 invoices 1---* payments
```

The price of a test is copied onto the order line and the reference range is copied onto the result, so a
later change in the catalogue never alters a historical report or invoice.

---

## 7. Configuration

| Variable | Default | Meaning |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `DATA_DIR` | `./data` | Directory that holds `erza.db` |
| `DB_FILE` | - | Explicit path of the database file |
| `SESSION_SECRET` | development value | Secret used to sign session tokens |
| `SESSION_HOURS` | `12` | Lifetime of a session |

---

## 8. Deployment

The application is a single service: Express serves the REST API and the compiled React client on the same
origin, so no cross-origin configuration is required.

For a free hosting platform such as Render or Railway:

- Build command: `npm install && npm run build`
- Start command: `npm start`
- Environment: `SESSION_SECRET` (any long random string), optionally `DATA_DIR`

The database is created and seeded on first boot, so the demonstration link is usable immediately. On a
free tier with an ephemeral disk the file is recreated with the demonstration data after a restart; attach a
persistent volume and point `DATA_DIR` at it if the data must survive.

---

## 9. Design notes

- **The order status is the backbone.** Every workflow endpoint checks the current state and answers `409`
  when the transition is not allowed, so a sample cannot be collected twice and a report cannot be produced
  before verification. The client hides buttons, but the server is the authority.
- **The client holds no business rules.** It stores the token, calls the API and renders the answer; totals,
  flags and statuses are always computed by the server.
- **One data access module.** All SQL lives in `server/src/` and goes through `db.js`, which keeps the storage
  engine replaceable: swapping SQLite for a server database means re-implementing that module, not the API.
- **Transactions.** Creating an order writes the order, its items, its specimens and its invoice atomically.
- **Security.** Passwords are stored as salted scrypt hashes, every query uses positional parameters, and all
  input is validated on the server independently of the client.

---

Author: Hamdy Mostafa Hamdy Ahmed - Software Engineering project, December 2026.
