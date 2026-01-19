<div align="center">

# سوا | Sawa

**منصة متكاملة لخدمات العمرة والسياحة والتأشيرات**

[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/your-org/sawa)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](LICENSE)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg?logo=docker)](https://github.com/your-org/sawa)

</div>

## Overview

Sawa is a comprehensive platform for Umrah, Tourism, and Visa services. It provides a complete order management system with tracking, payments, and admin chat support.

## Tech Stack

- **Backend**: NestJS, PostgreSQL, Prisma
- **Mobile**: Flutter (Coming Soon)
- **Web Admin**: Next.js, TypeScript

## Quick Start (Development)

### Prerequisites
- Node.js 20+
- Docker & Docker Compose
- pnpm

### 1. Clone and Setup

```bash
git clone https://github.com/your-org/sawa.git
cd sawa

# Copy environment file
cp .env.example .env
```

### 2. Start Services

```bash
# Start with Docker Compose (includes PostgreSQL)
docker compose -f docker-compose.dev.yml up -d

# Or run locally
cd server
pnpm install
pnpm prisma generate
pnpm prisma migrate deploy
pnpm run start:dev
```

### 3. Access the API

- **API**: http://localhost:3001
- **Swagger Docs**: http://localhost:3001/api/docs
- **Health Check**: http://localhost:3001/api/health

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/health` | Health check |
| `GET /api/version` | Version info |
| `GET /api/docs` | Swagger UI |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `APP_NAME` | `sawa` | Application name |
| `NODE_ENV` | `development` | Environment |
| `PORT` | `3001` | Server port |
| `DATABASE_URL` | - | PostgreSQL connection string |
| `JWT_SECRET` | - | JWT signing secret |

## Project Structure

```
sawa/
├── server/              # NestJS Backend
│   ├── src/
│   │   ├── admin/       # Admin management
│   │   ├── auth/        # Authentication
│   │   ├── health/      # Health & version
│   │   ├── prisma/      # Database module
│   │   └── settings/    # App settings
│   └── prisma/          # Database schema
├── web/                 # Next.js Admin Dashboard
├── mobile/              # Flutter App (Coming Soon)
└── docker-compose.yml   # Docker configuration
```

## License

This project is licensed under the GNU Affero General Public License v3.0 (AGPL v3).