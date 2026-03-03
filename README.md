# 🔌 Cord

A self-hostable, real-time chat application inspired by Discord. Built with Next.js, Socket.io, PostgreSQL, and Prisma.

![Stack](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![Stack](https://img.shields.io/badge/Socket.io-4-white?logo=socket.io)
![Stack](https://img.shields.io/badge/PostgreSQL-16-blue?logo=postgresql)
![Stack](https://img.shields.io/badge/Prisma-7-teal?logo=prisma)

## Features

- **Real-time messaging** — Socket.io powered instant messaging with typing indicators
- **Servers & Channels** — Create servers, organize with text channels
- **Invite system** — Share invite codes to let others join your server
- **User presence** — Online/offline status tracking
- **Discord-like UI** — Dark theme with familiar layout (server list, channels, chat, members)
- **JWT Authentication** — Secure auth with httpOnly cookies
- **Self-hostable** — One-command Docker deployment

## Quick Start (Docker)

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/)

### 1. Clone and configure

```bash
git clone https://github.com/rumianagent-hub/cord.git
cd cord
cp .env.example .env
```

Edit `.env` and set a strong `JWT_SECRET`:

```env
DATABASE_URL="postgresql://cord:cord@db:5432/cord"
JWT_SECRET="your-super-secret-random-string-here"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 2. Start

```bash
docker compose up -d
```

That's it! Cord is now running at [http://localhost:3000](http://localhost:3000).

### 3. Database migration

The container automatically runs migrations on startup. If you need to run them manually:

```bash
docker compose exec app npx prisma db push
```

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://cord:cord@db:5432/cord` |
| `JWT_SECRET` | Secret for signing JWT tokens | **Required** |
| `NEXT_PUBLIC_APP_URL` | Public URL of the app | `http://localhost:3000` |
| `PORT` | Server port | `3000` |

## Production Deployment

### With Docker Compose (recommended)

```bash
# Generate a secure JWT secret
export JWT_SECRET=$(openssl rand -base64 32)
export NEXT_PUBLIC_APP_URL=https://your-domain.com

docker compose -f docker-compose.prod.yml up -d
```

### Reverse Proxy (nginx)

```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

> **Important:** The WebSocket upgrade headers (`Upgrade` and `Connection`) are required for Socket.io to work.

## Manual Setup (Development)

### Prerequisites

- Node.js 20+
- PostgreSQL 16+

### 1. Install dependencies

```bash
git clone https://github.com/rumianagent-hub/cord.git
cd cord
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env with your PostgreSQL connection string and JWT secret
```

### 3. Set up database

```bash
npx prisma db push
```

### 4. Start development server

```bash
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000).

## Updating

### Docker

```bash
git pull
docker compose down
docker compose build --no-cache
docker compose up -d
```

### Manual

```bash
git pull
npm install
npx prisma db push
npm run build
npm start
```

## Tech Stack

- **Frontend:** Next.js 15 (App Router), Tailwind CSS, shadcn/ui, Lucide Icons
- **Backend:** Next.js API Routes, Custom Node.js server with Socket.io
- **Database:** PostgreSQL with Prisma ORM
- **Auth:** JWT (jose for edge, jsonwebtoken for server)
- **Real-time:** Socket.io
- **Deployment:** Docker + Docker Compose

## Project Structure

```
cord/
├── src/
│   ├── app/            # Next.js App Router pages & API routes
│   ├── components/     # React components (UI + feature)
│   ├── lib/            # Utilities (prisma, auth, socket)
│   └── middleware.ts   # Auth middleware
├── prisma/
│   └── schema.prisma   # Database schema
├── server.js           # Custom server (Next.js + Socket.io)
├── docker-compose.yml  # Docker setup
├── Dockerfile
└── README.md
```

## License

MIT
