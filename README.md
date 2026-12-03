# DevTrack — Project Management System

A Java full-stack project management platform built with Java 21, Spring Boot, React, and MySQL.

## Features
- JWT-based registration and login
- Create, view, update, and delete projects
- Create, update, and delete tasks
- Kanban-style task board (TODO, IN_PROGRESS, DONE)
- Task priority and due dates
- Dashboard metrics
- Activity log for project/task actions
- Responsive React interface
- Docker Compose setup for MySQL

> This repository is a complete runnable MVP foundation. GitHub OAuth/commit synchronization, email deadline notifications, and production deployment credentials are intentionally left as integration extensions.

## Requirements
- Java 21+
- Node.js 20+
- Docker Desktop (recommended) or MySQL 8+

## 1. Start MySQL
From the repository root:
```bash
docker compose up -d mysql
```

## 2. Start the backend
```bash
cd backend
./mvnw spring-boot:run
```
On Windows use `mvnw.cmd spring-boot:run`. If the Maven wrapper is not present, install Maven and run `mvn spring-boot:run`.

Backend: http://localhost:8080

## 3. Start the frontend
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend: http://localhost:5173

## Default configuration
The backend reads settings from `backend/src/main/resources/application.properties`.
For local development, the default database is:
- Database: `devtrack`
- Username: `devtrack`
- Password: `devtrack`

Change the JWT secret and database credentials before any public deployment.

## API overview
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/projects` | List current user's projects |
| POST | `/api/projects` | Create project |
| GET | `/api/projects/{id}` | Project details |
| PUT | `/api/projects/{id}` | Update project |
| DELETE | `/api/projects/{id}` | Delete project |
| GET | `/api/projects/{id}/tasks` | List project tasks |
| POST | `/api/projects/{id}/tasks` | Create task |
| PUT | `/api/tasks/{id}` | Update task |
| DELETE | `/api/tasks/{id}` | Delete task |
| GET | `/api/dashboard` | Dashboard metrics |
| GET | `/api/activity` | Recent activity |

All endpoints except `/api/auth/**` require `Authorization: Bearer <token>`.

## GitHub upload
1. Extract the ZIP.
2. Create a new empty GitHub repository named `DevTrack`.
3. In this folder run:
```bash
git init
git add .
git commit -m "Initial commit - DevTrack project management system"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/DevTrack.git
git push -u origin main
```

Never commit real passwords, API keys, or production JWT secrets.
