# ERZA - Medical Laboratory Management System

A laboratory information system for a clinical laboratory, written for a Software Engineering
course project. It follows a specimen from the physician's request to the signed report and the
payment, and covers the three roles that work in the laboratory: the reception desk, the bench
technician and the pathologist.

The application is a client-server system with two halves at the top of this repository:

- `backend/` - the REST API: Node.js, Express, a SQLite database, the schema and the demonstration data.
- `frontend/` - the web client: React and Vite, built into `frontend/dist` and served by the API.

Run it with `npm install` (which builds the client) and then `npm start`; the site opens on
http://localhost:3000.

## Contents

| Folder | What is in it |
| --- | --- |
| `backend/` | The complete REST API: Node.js, Express, SQLite, the schema, the seed and every route |
| `frontend/` | The complete React client: every page, component, stylesheet and font |
| `SRS/` | Software Requirements Specification (docx and pdf) |
| `Diagrams/` | UML diagrams (use case, class, object, sequence, activity, component) and the ERD, as PNG, SVG and a single PDF |
| `Report/` | Project report (docx and pdf) |

## Running the application

Requires Node.js 18 or newer.

```
npm install
npm start
```

`npm install` also builds the React client. `npm start` serves both the API and the client on
`http://localhost:3000`. On the first start the server creates the SQLite database, applies the
schema and loads the demonstration data, so there is nothing to configure.

### Demonstration accounts

| Role | Username | Password |
| --- | --- | --- |
| Reception | `reception` | `reception123` |
| Laboratory technician | `lab` | `lab123` |
| Pathologist (doctor) | `doctor` | `doctor123` |
| Laboratory owner | `owner` | `owner2026` |

The owner account signs in at `/owner` and lists every account created on the site - the patients
who registered from the public page and the laboratory staff - newest first.

### Configuration

All settings have working defaults. They can be overridden with environment variables:
`PORT`, `DATA_DIR` (where the database file lives), `SESSION_SECRET` and `SESSION_HOURS`.

## The public website

The client also contains the public website of the laboratory, in Arabic and right to left. It is a
separate layer from the system behind the sign-in: it shows the test catalogue and the packages
without prices, and it takes visit registrations. A registration creates the patient file that the
reception desk works from.

## Documentation

- `SRS/SRS_ERZA.pdf` - the requirements: actors, functional and non-functional requirements, data model, business rules.
- `Report/ERZA_Project_Report.pdf` - analysis, design, implementation and testing.
- `Diagrams/UML_Diagrams_ERZA.pdf` - the six UML diagrams, one per page.
