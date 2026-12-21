# Hypemoments

The frontend uses React, React Router and Vite. The backend runs on Node.js with NestJS, TypeORM and PostgreSQL. Both use TypeScript.

## Setup

Install Git, Node.js 22.12 or newer with npm, and PostgreSQL.

Clone the repo and install the dependencies for both apps.

```sh
git clone https://github.com/l44u2/course_work_dpzsp_lpnu.git
cd course_work_dpzsp_lpnu

cd back
npm ci
cd ../front
npm ci
cd ..
```

## Database

Start PostgreSQL. In pgAdmin, create a login role called `hypemoments_app` and set a password. Create an empty database called `hypemoments` owned by that role.

Create `back/.env` with your database password and a separate random value for `JWT_SECRET`. Keep this file out of Git.

```dotenv
DB_HOST=localhost
DB_PORT=5432
DB_DATABASE=hypemoments
DB_USERNAME=hypemoments_app
DB_PASSWORD=<database_password>
JWT_SECRET=<random_secret>
NODE_ENV=development
DB_SYNCHRONIZE=true
PORT=3000
```

Use `DB_SYNCHRONIZE=true` only with an empty development database. If the tables already exist, set it to `false`.

## Running locally

Start the backend from the repo root.

```sh
cd back
npm run start:dev
```

On the first run, wait for TypeORM to create the tables, then set `DB_SYNCHRONIZE=false` and restart the backend. Run this query once in the `hypemoments` database to add the seat categories. Prices are in kopiykas.

```sql
INSERT INTO seat_categories (name, price)
VALUES ('standard', 15000), ('vip', 25000), ('balcony', 20000)
ON CONFLICT (name) DO NOTHING;
```

Open a second terminal in the repo root and start the frontend.

```sh
cd front
npm run dev
```

Open [localhost:5173](http://localhost:5173) or the URL Vite prints if that port is in use. Check [localhost:3000/seats/categories](http://localhost:3000/seats/categories) for the three seat categories.
