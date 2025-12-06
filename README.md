# Website Q&A

A full-stack application that allows users to ask questions about any website. The app scrapes the website content and uses AI to answer questions based on the scraped data.

## Tech Stack

- **Frontend**: Next.js 16, React 19, TanStack Query, Tailwind CSS
- **Backend**: Express.js, TypeScript
- **Job Queue**: BullMQ with Redis
- **Database**: PostgreSQL with Drizzle ORM
- **Web Scraping**: Playwright
- **AI**: OpenAI GPT-3.5 or Hugging Face (configurable)

## Prerequisites

- Node.js 18+
- Docker and Docker Compose
- OpenAI API key or Hugging Face API key

## Quick Start

### 1. Clone and Install Dependencies

```bash
npm install
```

### 2. Start Infrastructure (PostgreSQL & Redis)

```bash
docker-compose up -d
```

### 3. Install Playwright Browsers

```bash
npm run playwright:install
```

### 4. Configure Environment Variables

Copy the example env files and configure:

```bash
# Backend
cp backend/env.example backend/.env

# Frontend (optional, defaults work for local dev)
cp frontend/env.example frontend/.env.local
```

Edit `backend/.env` with your settings:

```env
# Server
PORT=3001

# Database
DATABASE_URL=postgresql://sbl_user:sbl_password@localhost:5432/sbl_db

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# AI Provider: 'openai' or 'huggingface'
AI_PROVIDER=openai

# OpenAI (if using OpenAI)
OPENAI_API_KEY=your-api-key-here
OPENAI_MODEL=gpt-3.5-turbo

# Hugging Face (if using Hugging Face)
HUGGINGFACE_API_KEY=your-api-key-here
HUGGINGFACE_MODEL=mistralai/Mixtral-8x7B-Instruct-v0.1
```

### 5. Generate and Run Database Migrations

```bash
npm run db:generate
npm run db:push
```

### 6. Start the Application

```bash
npm run dev
```

This starts:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Background Worker (for job processing)

## Usage

1. Open http://localhost:3000
2. Enter a website URL (e.g., `https://example.com`)
3. Type your question about the website
4. Click "Submit Question"
5. Wait for the AI to scrape the site and generate an answer

## Project Structure

```
sbl/
├── frontend/                 # Next.js frontend
│   ├── app/                  # App router pages
│   ├── components/           # React components
│   └── lib/                  # API client, hooks, utilities
├── backend/                  # Express backend
│   ├── src/
│   │   ├── db/               # Drizzle schema and migrations
│   │   ├── jobs/             # BullMQ queue and workers
│   │   ├── routes/           # API routes
│   │   ├── services/         # Business logic
│   │   └── server.ts         # Express server
│   └── drizzle.config.ts     # Drizzle configuration
├── docker-compose.yml        # PostgreSQL & Redis
└── package.json              # Monorepo configuration
```

## API Endpoints

### POST /api/tasks
Create a new task to scrape a website and answer a question.

**Request:**
```json
{
  "url": "https://example.com",
  "question": "What is this website about?"
}
```

**Response:**
```json
{
  "id": "uuid",
  "url": "https://example.com",
  "question": "What is this website about?",
  "status": "pending",
  "answer": null,
  "error": null,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### GET /api/tasks/:id
Get task status and result.

**Response:**
```json
{
  "id": "uuid",
  "url": "https://example.com",
  "question": "What is this website about?",
  "status": "completed",
  "answer": "This website is about...",
  "error": null,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

## Task Status Values

- `pending` - Task created, waiting to be processed
- `processing` - Worker is scraping the website and generating answer
- `completed` - Answer generated successfully
- `failed` - An error occurred during processing

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start all services (frontend, backend, worker) |
| `npm run dev:frontend` | Start frontend only |
| `npm run dev:backend` | Start backend API only |
| `npm run dev:worker` | Start background worker only |
| `npm run build` | Build for production |
| `npm run db:generate` | Generate Drizzle migrations |
| `npm run db:push` | Push schema to database |
| `npm run db:migrate` | Run migrations |
| `npm run playwright:install` | Install Playwright browsers |

## Troubleshooting

### "Cannot connect to database"
Make sure Docker containers are running:
```bash
docker-compose ps
docker-compose up -d
```

### "Playwright browser not found"
Install Playwright browsers:
```bash
npm run playwright:install
```

### "AI API error"
Check your API key is set correctly in `backend/.env` and you have sufficient credits/quota.

## License

ISC


