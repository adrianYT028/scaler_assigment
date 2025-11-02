# Calendar Application

A professional Google Calendar clone built with React, TypeScript, Node.js, and PostgreSQL.

## Quick Start

### Install Dependencies
```bash
npm run install:all
```

### Setup Database
1. Create PostgreSQL database named `calendar_db`
2. Copy `.env.example` to `.env` in both client and server folders
3. Update database credentials in `server/.env`
4. Run migrations:
```bash
cd server
npm run migrate
```

### Run Development Server
```bash
npm run dev
```

Open http://localhost:3000 to view the application.

## Documentation

See [README.md](./README.md) for complete documentation.

## Technology Stack
- Frontend: React + TypeScript + Vite + Tailwind CSS
- Backend: Node.js + Express + PostgreSQL
- State Management: Zustand
- Animations: Framer Motion
