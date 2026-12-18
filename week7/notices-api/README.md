# Week 7 STNHS Notices Board

This project serves the STNHS notices board, an Express REST API, and a static database reference page for the Week 7 SQL exercise. Notices are still stored in a JavaScript array in server memory; the board does not read from PostgreSQL or Supabase yet.

The starter notices are clearly labeled demonstration content and are not official school announcements. Check current school details with STNHS.

## Requirements and setup

- Node.js
- npm

From the repository root, install dependencies and start the server:

```powershell
cd .\week7\notices-api
npm.cmd install
npm.cmd start
```

The server listens on `http://localhost:3001`. Open `http://localhost:3001/index.html` for the board and use the Database link for the table reference. The static files are served from `public/`.

## Technologies

- Node.js
- Express 5
- CORS middleware
- Nodemon for development reloads
- In-memory JavaScript array

## API

Base URL: `http://localhost:3001`

| Method | Endpoint | Success response |
| --- | --- | --- |
| GET | `/` | `Hello from Express` for non-HTML requests; portal HTML for browsers |
| GET | `/api/health` | `200` and `{ "status": "ok" }` |
| GET | `/api/notices` | `200` and an array of notices |
| GET | `/api/notices?search=library` | `200` and notices whose title or message matches |
| GET | `/api/notices/:id` | `200` and one notice |
| POST | `/api/notices` | `201` and the created notice |
| PUT | `/api/notices/:id` | `200` and the updated notice |
| PATCH | `/api/notices/:id` | `200` and the updated notice (optional partial-update challenge) |
| DELETE | `/api/notices/:id` | `204` with an empty response body |

Each notice contains a numeric `id`, `title`, `message`, `category`, and ISO `createdAt` timestamp. IDs increment for newly created notices. Search is case-insensitive and checks the title and message.

### Example request bodies

POST and PUT require a non-empty title and message. A title may contain at most 100 characters. `category` is optional and, when provided, must be one of `general`, `academic`, `events`, `enrollment`, or `reminders`.

```json
{
  "title": "Library schedule reminder",
  "message": "Please check the school office for the current schedule.",
  "category": "academic"
}
```

For example, after the server starts, this PowerShell request creates a notice:

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:3001/api/notices" -ContentType "application/json" -Body '{"title":"Library schedule reminder","message":"Please check with the school office for the current schedule.","category":"academic"}'
```

PATCH accepts any non-empty subset of `title`, `message`, and `category`, with the same validation for fields that are supplied.

### Status and errors

- `200 OK`: successful GET, PUT, or PATCH
- `201 Created`: successful POST
- `204 No Content`: successful DELETE
- `400 Bad Request`: invalid fields or malformed JSON
- `404 Not Found`: unknown notice ID or route
- `500 Internal Server Error`: unexpected server failure; internal details are not returned

Errors use JSON, for example:

```json
{ "error": "Title is required." }
```

The request logger prints each request's method and URL. Middleware is registered in order: request logger, CORS, JSON parser, static files, API routes, JSON 404 handler, and four-argument error handler.

## Postman

Import `postman\STNHS-Notices-API.postman_collection.json` into Postman. The collection variable `baseUrl` is set to `http://localhost:3001`. Start the server, then run the requests in collection order. The valid POST saves its generated ID for the successful DELETE request. Assertions cover status codes, JSON shape, numeric IDs, error bodies, and the empty successful DELETE body. The last two requests demonstrate and test PATCH.

## In-memory data behavior

The API starts with four demonstration notices and creates additional notices in memory. All notice data and incrementing IDs reset when the server restarts. This in-memory behavior carries forward the Week 6 CRUD exercise; do not use this API for real school publishing or as a production data store.

## Frontend/API integration

The served portal's announcement board calls `http://localhost:3001/api/notices` to load, search, create, update, and delete notices. It displays loading and request errors instead of claiming a failed request succeeded. The login/profile demonstration remains browser-local and is not secure authentication.

## Week 7 database exercise

Run `..\queries.sql` in the Supabase SQL Editor to create the `public.notices` table, inspect its constraints, enable row-level security, and practice the listed CRUD and search queries. The Database page is a static explanation of the schema and example rows; it does not fetch from Supabase. The board remains in-memory for this lab.
