# Uniconnect · US Atlas

Interactive map of US universities, cities, and employers for Uniconnect counselors.
Built with Next.js (App Router) and MongoDB Atlas. All map content lives in the
database and can be added, edited, and deleted directly on the map.

## Project layout

```
├── app/           Pages + API routes (auth, data, CRUD)
├── components/    Map, explorer sidebar, modals, editor
├── lib/           Mongo connection, Mongoose models, JWT auth, API client
├── styles/        Design system CSS
├── data/          Original JSON snapshots — seed source and read-only fallback
├── scripts/       seed.mjs — imports data/ into MongoDB
└── public/        State PDF guides, company logos, icons
```

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your MongoDB Atlas connection
   string and a random JWT secret.

3. Seed the database (imports everything from `data/` and creates the admin user):

   ```bash
   npm run seed
   ```

## Run

```bash
npm run dev      # development on http://localhost:3000
npm run build    # production build
npm start        # serve the production build
```

Sign in with the admin account (default `Uniconnect` / `Uniconnect`, configurable via
`ADMIN_USERNAME` / `ADMIN_PASSWORD` when seeding).

## Editing the map

Turn on **Edit map** in the header, then:

- Click any marker (university, city, label, company logo, industry icon) to edit or delete it.
- Pick a type from the "Add to map" bar, click a spot on the map, and fill in the form.

All changes are saved to MongoDB immediately.

## API overview

| Method | Path                 | Auth | Purpose                          |
| ------ | -------------------- | ---- | -------------------------------- |
| POST   | `/api/auth/login`    | –    | Sign in, returns a JWT           |
| GET    | `/api/data`          | –    | All map collections in one call  |
| GET    | `/api/:type`         | –    | List one collection              |
| POST   | `/api/:type`         | JWT  | Create an item                   |
| PUT    | `/api/:type/:id`     | JWT  | Update an item                   |
| DELETE | `/api/:type/:id`     | JWT  | Delete an item                   |
| GET    | `/api/health`        | –    | Server + database status         |

`:type` is one of `universities`, `cities`, `texts`, `logos`, `icons`.
