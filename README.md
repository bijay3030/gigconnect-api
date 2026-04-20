# GigConnect (Rails + React in One Project)

This repository now contains both backend and frontend:

- Rails API backend in the project root
- React + Vite frontend in `frontend/`

## Run in development

1. Install backend dependencies:
   `bundle install`
2. Install frontend dependencies:
   `cd frontend && npm install`
3. Start both servers from project root:
   `bin/dev`

This starts:

- Rails API on `http://localhost:3000`
- Vite frontend on `http://localhost:5173`

Frontend API calls go to `/api/v1` and are proxied by Vite to Rails.
