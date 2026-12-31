# CureZone

Book doctor appointments online. Live at https://curezone.vercel.app (staff panel at `/admin`).

| Folder | What it is |
| --- | --- |
| `frontend` | Patient site: React, Vite, Tailwind |
| `admin` | Staff panel for admins and doctors, served at `/admin` |
| `Backend` | Express API with MongoDB and Cloudinary |
| `api` | Vercel entry point for the API |

## Run it locally

1. Run `npm install` in `Backend`, `frontend` and `admin`.
2. Copy `Backend/.env.example` to `Backend/.env` and fill it in.
3. Run `npm run seed` in `Backend` to add sample doctors (only works on an empty database).
4. Start `npm run server` in `Backend`, then `npm run dev` in `frontend` and in `admin`.

Run the tests with `npm test`. Without a reachable `MONGODB_URI`, the site shows sample doctors and turns off accounts and bookings.

## Deploy

Every push to `main` deploys to production on Vercel. Other branches get a preview link.
