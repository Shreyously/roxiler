# Store Rating Platform (MVP)

Monorepo implementation for the FullStack Intern Coding Challenge.

## Stack

- Backend: NestJS + Prisma
- Frontend: React + React Router + React Query
- Database: PostgreSQL
- Auth: JWT + role guards

## Project Structure

- `backend/` NestJS API, Prisma schema/migrations/seed, tests
- `frontend/` React client

## Quick Start

1. Configure environment files:
   - `backend/.env`
   - `frontend/.env`
2. Install dependencies:
   - `cd backend && npm install`
   - `cd ../frontend && npm install`
3. Setup DB:
   - `cd ../backend`
   - `npx prisma migrate dev --name init`
   - `npm run prisma:seed`
4. Run:
   - Backend: `npm run start:dev`
   - Frontend: `cd ../frontend && npm run dev`

## Default Seed Accounts

- Admin: `admin@platform.com` / `Admin@123!`
- Store owner: `owner@platform.com` / `Owner@123!`
- Users:
  - `userone@platform.com` / `UserOne@123!`
  - `usertwo@platform.com` / `UserTwo@123!`

