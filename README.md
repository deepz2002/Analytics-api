# Unified Event Analytics Backend

Minimal setup steps to run the API locally.

## Prerequisites
- Node.js 20+ and npm.
- Local MongoDB instance or a connection string to a MongoDB cluster.

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create your environment file:
   ```bash
   cp .env.example .env
   ```
3. Edit `.env` and set:
   - `MONGO_URI` to your Mongo connection string (e.g., `mongodb://localhost:27017`).
   - `MONGO_DB_NAME` to the database name you want to use.
   - Update any other secrets as needed.
4. Start the dev server:
   ```bash
   npm run dev
   ```
5. The API listens on the port defined in `.env` (defaults to `4000`). Check `http://localhost:4000/health` to verify it is running.

## Notes
- Nodemon watches files and restarts automatically during development.
- Swagger docs are served at `http://localhost:4000/api-docs` when the server is running.
