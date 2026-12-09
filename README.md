# Trickstep

Trickstep is a self-hosted 2D Canvas precision platformer backed by a custom Node.js + Express REST & WebSocket API and a relational MySQL / MariaDB database.

## Prerequisites

- Node.js 20+
- MySQL 8.0+ or **XAMPP (Apache + MySQL / MariaDB)**

## Setup with XAMPP / MySQL

1. Start **MySQL** (and **Apache** if opening phpMyAdmin) in the XAMPP Control Panel.
2. Create the database (in phpMyAdmin or CMD `mysql -u root`):
   ```sql
   CREATE DATABASE IF NOT EXISTS trickstep CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
3. Copy `.env.example` to `.env` and configure your MySQL credentials (for default XAMPP: `MYSQL_HOST=127.0.0.1`, `MYSQL_PORT=3306`, `MYSQL_USER=root`, `MYSQL_PASSWORD=`, `MYSQL_DATABASE=trickstep`, and set `ADMIN_EMAILS=your_admin@example.com`).
4. Install dependencies and apply all database migrations:
   ```bash
   npm install
   npm run db:migrate
   npm run db:check
   ```

## Run Locally (and LAN Demo Mode)

Start the API and frontend in two terminals:

```bash
# Terminal 1 — Express API + WebSocket server (port 3001)
npm run dev:api

# Terminal 2 — Vite frontend (port 5173, exposed on LAN via host: true)
npm run dev
```

- Open `http://localhost:5173` on your machine.
- Other devices on the same Wi-Fi/LAN can open `http://<YOUR_PC_IP>:5173` so their real LAN IP addresses and devices appear live in **Admin → Activity log**.

## Verification Commands

- `npm run test:api` — Run API integration and schema tests
- `npm run build` — Build production frontend bundle
- `npm run lint` — Run ESLint checks
- `npm run typecheck` — Run TypeScript/JSConfig type checks
