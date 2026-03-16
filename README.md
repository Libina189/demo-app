# Full-Stack Boilerplate

A minimal full-stack app with **Node.js**, **Express**, and **SQLite**. No database server needed—SQLite runs as a file.

## Features

- **CRUD API** for items (`/api/items`)
- **Form submission** to create and update items
- **SQLite database** via sql.js (pure JS, no native deps—auto-created on first run)
- **Dark UI** with responsive layout

## Quick Start

```bash
cd full-stack-boilerplate
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## API Endpoints

| Method | Endpoint       | Description    |
|--------|----------------|----------------|
| GET    | `/api/items`   | List all items |
| GET    | `/api/items/:id` | Get one item |
| POST   | `/api/items`   | Create item    |
| PUT    | `/api/items/:id` | Update item  |
| DELETE | `/api/items/:id` | Delete item  |

### Example: Create item

```bash
curl -X POST http://localhost:3000/api/items \
  -H "Content-Type: application/json" \
  -d '{"name":"My Item","description":"Optional description"}'
```

## Project Structure

```
full-stack-boilerplate/
├── server.js       # Express server + API routes
├── database.js     # SQLite setup + CRUD helpers
├── public/
│   ├── index.html  # Main page
│   ├── styles.css  # Styles
│   └── app.js      # Frontend logic
├── data.db         # SQLite DB (created on first run)
└── package.json
```

## Dev Mode

Run with auto-reload:

```bash
npm run dev
```
