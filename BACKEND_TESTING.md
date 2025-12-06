# Backend Testing Guide

## Prerequisites Check

1. **Verify Docker is running**
   ```bash
   docker --version
   docker-compose --version
   ```

2. **Verify Node.js is installed**
   ```bash
   node --version  # Should be 18+
   npm --version
   ```

## Step-by-Step Backend Testing

### Step 1: Start Infrastructure Services

Start PostgreSQL and Redis using Docker Compose:

```bash
cd /Users/genesis/Documents/sbl
docker-compose up -d
```

**Verify services are running:**
```bash
docker-compose ps
```

You should see both `sbl-postgres` and `sbl-redis` with status "Up".

**Check logs if needed:**
```bash
docker-compose logs postgres
docker-compose logs redis
```

### Step 2: Install Playwright Browsers

Playwright needs to download Chromium browser:

```bash
cd backend
npx playwright install chromium
```

Or from root:
```bash
npm run playwright:install
```

### Step 3: Configure Environment Variables

Create and configure the backend `.env` file:

```bash
cd backend
cp env.example .env
```

Edit `.env` with your configuration:

```env
# Server
PORT=3001

# Database (matches docker-compose.yml)
DATABASE_URL=postgresql://sbl_user:sbl_password@localhost:5432/sbl_db

# Redis (matches docker-compose.yml)
REDIS_HOST=localhost
REDIS_PORT=6379

# AI Provider: 'openai' or 'huggingface'
AI_PROVIDER=openai

# OpenAI Configuration (if using OpenAI)
OPENAI_API_KEY=your-openai-api-key-here
OPENAI_MODEL=gpt-3.5-turbo

# Hugging Face Configuration (if using Hugging Face)
HUGGINGFACE_API_KEY=your-huggingface-api-key-here
HUGGINGFACE_MODEL=mistralai/Mixtral-8x7B-Instruct-v0.1
```

**Important:** Replace `your-openai-api-key-here` or `your-huggingface-api-key-here` with your actual API key.

### Step 4: Set Up Database Schema

Generate and push the database schema:

```bash
cd backend

# Generate migration files
npm run db:generate

# Push schema to database (creates tables)
npm run db:push
```

**Verify tables were created:**
```bash
# Connect to PostgreSQL
docker exec -it sbl-postgres psql -U sbl_user -d sbl_db

# List tables
\dt

# Check tasks table structure
\d tasks

# Exit
\q
```

### Step 5: Start the Backend Server

In one terminal, start the Express API server:

```bash
cd backend
npm run dev
```

You should see:
```
🚀 Server running on http://localhost:3001
📊 Health check: http://localhost:3001/health
```

**Test health endpoint:**
```bash
curl http://localhost:3001/health
```

Expected response:
```json
{"status":"ok","timestamp":"2024-01-01T00:00:00.000Z"}
```

### Step 6: Start the Background Worker

In a **second terminal**, start the BullMQ worker:

```bash
cd backend
npm run worker
```

You should see:
```
Starting scraper worker...
Connecting to Redis at localhost:6379
[Worker] Worker is ready and listening for jobs
```

### Step 7: Test API Endpoints

#### Test 1: Create a Task (POST /api/tasks)

```bash
curl -X POST http://localhost:3001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com",
    "question": "What is this website about?"
  }'
```

**Expected Response:**
```json
{
  "id": "uuid-here",
  "url": "https://example.com",
  "question": "What is this website about?",
  "status": "pending",
  "answer": null,
  "error": null,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

**Save the `id` from the response for the next test.**

#### Test 2: Check Task Status (GET /api/tasks/:id)

Replace `YOUR_TASK_ID` with the ID from Test 1:

```bash
curl http://localhost:3001/api/tasks/YOUR_TASK_ID
```

**Initial Response (pending/processing):**
```json
{
  "id": "uuid-here",
  "url": "https://example.com",
  "question": "What is this website about?",
  "status": "processing",
  "answer": null,
  "error": null,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

**Final Response (completed):**
```json
{
  "id": "uuid-here",
  "url": "https://example.com",
  "question": "What is this website about?",
  "status": "completed",
  "answer": "Example.com is a domain used for illustrative examples...",
  "error": null,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

#### Test 3: Poll Task Status

Keep checking the task status until it's completed:

```bash
# Run this multiple times
curl http://localhost:3001/api/tasks/YOUR_TASK_ID | jq '.status'
```

Watch the status change: `pending` → `processing` → `completed`

#### Test 4: Test Error Handling

**Invalid URL:**
```bash
curl -X POST http://localhost:3001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "url": "not-a-valid-url",
    "question": "Test question"
  }'
```

Expected: `400 Bad Request` with error message

**Missing Fields:**
```bash
curl -X POST http://localhost:3001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com"
  }'
```

Expected: `400 Bad Request` with error message

**Non-existent Task:**
```bash
curl http://localhost:3001/api/tasks/non-existent-id
```

Expected: `404 Not Found`

### Step 8: Monitor Worker Logs

Watch the worker terminal for processing logs:

```
[Job uuid] Starting processing for task uuid
[Job uuid] URL: https://example.com
[Job uuid] Question: What is this website about?
[Job uuid] Status updated to processing
[Job uuid] Scraping website...
[Job uuid] Scraped 1234 characters
[Job uuid] Generating AI answer...
[Job uuid] AI answer generated
[Job uuid] Task completed successfully
[Worker] Job uuid completed successfully
```

### Step 9: Verify Database

Check that the task was saved in PostgreSQL:

```bash
docker exec -it sbl-postgres psql -U sbl_user -d sbl_db

# View all tasks
SELECT id, url, status, LEFT(question, 50) as question_preview, 
       LEFT(answer, 50) as answer_preview, created_at 
FROM tasks 
ORDER BY created_at DESC 
LIMIT 5;

# Exit
\q
```

### Step 10: Test with Different Websites

Try different websites:

```bash
# Test with a simple website
curl -X POST http://localhost:3001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://www.wikipedia.org",
    "question": "What is Wikipedia?"
  }'

# Test with a news site
curl -X POST http://localhost:3001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://news.ycombinator.com",
    "question": "What is the main purpose of this website?"
  }'
```

## Troubleshooting

### Issue: "Cannot connect to database"
- Check Docker containers: `docker-compose ps`
- Check database logs: `docker-compose logs postgres`
- Verify DATABASE_URL in `.env` matches docker-compose.yml

### Issue: "Cannot connect to Redis"
- Check Redis container: `docker-compose ps`
- Test Redis: `docker exec -it sbl-redis redis-cli ping` (should return "PONG")
- Verify REDIS_HOST and REDIS_PORT in `.env`

### Issue: "Playwright browser not found"
- Run: `npx playwright install chromium`
- Or: `npm run playwright:install`

### Issue: "AI API error"
- Verify API key is set in `.env`
- Check API key is valid and has credits/quota
- For OpenAI: Check https://platform.openai.com/api-keys
- For Hugging Face: Check https://huggingface.co/settings/tokens

### Issue: Worker not processing jobs
- Verify worker is running (check terminal)
- Check Redis connection in worker logs
- Verify job was added to queue (check server logs)

### Issue: Task stuck in "processing"
- Check worker logs for errors
- Check if worker process is still running
- Verify AI API key is working

## Quick Test Script

Save this as `test-backend.sh`:

```bash
#!/bin/bash

echo "1. Testing health endpoint..."
curl -s http://localhost:3001/health | jq

echo -e "\n2. Creating task..."
TASK_RESPONSE=$(curl -s -X POST http://localhost:3001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com",
    "question": "What is this website about?"
  }')

echo "$TASK_RESPONSE" | jq

TASK_ID=$(echo "$TASK_RESPONSE" | jq -r '.id')
echo -e "\nTask ID: $TASK_ID"

echo -e "\n3. Polling task status (will check 10 times)..."
for i in {1..10}; do
  STATUS=$(curl -s http://localhost:3001/api/tasks/$TASK_ID | jq -r '.status')
  echo "Attempt $i: Status = $STATUS"
  if [ "$STATUS" = "completed" ] || [ "$STATUS" = "failed" ]; then
    echo -e "\n4. Final result:"
    curl -s http://localhost:3001/api/tasks/$TASK_ID | jq
    break
  fi
  sleep 3
done
```

Make it executable and run:
```bash
chmod +x test-backend.sh
./test-backend.sh
```


