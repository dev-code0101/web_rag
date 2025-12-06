Title: Website scrape RAG

Input:
* A website URL
* A question about that website

Output
The frontend should display the task status and final Al answer once the job completes.

Tools:
Next.js TanStack Query for API calls
Express for backend and BullMQ for background processing
Drizzle ORM + PostgreSQL for persistence Browser automation & scraping


Full list of steps involved 

Here's the detailed step-by-step plan for implementation:

## Frontend Setup

1. **Complete Next.js initialization**
   - Wait for Next.js installation to finish
   - Verify project structure created successfully

2. **Install frontend dependencies**
   - Install TanStack Query (`@tanstack/react-query`)
   - Install axios for API calls
   - Install any additional UI dependencies

3. **Configure TanStack Query**
   - Create `frontend/lib/queryClient.ts` with QueryClient configuration
   - Set up QueryClientProvider in root layout
   - Configure polling and refetch settings

4. **Create API client utility**
   - Create `frontend/lib/api.ts` with axios instance
   - Set up base URL from environment variables
   - Create typed API functions for task submission and status checking

5. **Build UI components**
   - Create `frontend/components/SubmissionForm.tsx` - form with URL input and question textarea
   - Create `frontend/components/TaskStatus.tsx` - display current task status with loading states
   - Create `frontend/components/TaskResult.tsx` - display AI answer when completed
   - Add basic styling with Tailwind CSS

6. **Create TanStack Query hooks**
   - Create `useCreateTask` mutation hook in `frontend/lib/hooks/useCreateTask.ts`
   - Create `useTaskStatus` query hook in `frontend/lib/hooks/useTaskStatus.ts` with polling

7. **Build main page**
   - Update `frontend/app/page.tsx` to integrate all components
   - Handle form submission and task tracking
   - Implement proper loading and error states

8. **Environment configuration**
   - Create `frontend/.env.local` with API base URL
   - Create `frontend/.env.example` template

## Backend Setup

9. **Initialize Express backend**
   - Create `backend` directory structure
   - Initialize package.json with TypeScript
   - Install Express, BullMQ, Drizzle ORM, Playwright, OpenAI SDK, PostgreSQL client

10. **Set up TypeScript configuration**
    - Create `backend/tsconfig.json`
    - Configure ts-node-dev for development

11. **Create Drizzle schema**
    - Create `backend/src/db/schema.ts` with tasks table
    - Create `backend/src/db/index.ts` for database connection
    - Create `backend/drizzle.config.ts`

12. **Build services layer**
    - Create `backend/src/services/scraper.service.ts` - Playwright web scraping
    - Create `backend/src/services/ai.service.ts` - OpenAI API integration
    - Create `backend/src/services/db.service.ts` - Drizzle ORM operations

13. **Set up BullMQ**
    - Create `backend/src/jobs/queue.ts` - BullMQ queue configuration
    - Create `backend/src/jobs/scraper.processor.ts` - Job processor logic
    - Create `backend/src/jobs/worker.ts` - Worker initialization

14. **Create Express API routes**
    - Create `backend/src/routes/tasks.ts` with POST and GET endpoints
    - Add middleware for error handling and CORS
    - Create `backend/server.ts` - Express server entry point

15. **Environment configuration**
    - Create `backend/.env` with database, Redis, OpenAI API key
    - Create `backend/.env.example` template

## Infrastructure

16. **Docker Compose setup**
    - Create `docker-compose.yml` with PostgreSQL and Redis services
    - Start services and verify connections

17. **Database migration**
    - Generate and run Drizzle migrations
    - Verify database schema created

## Testing & Polish

18. **Test full flow**
    - Start backend server
    - Start frontend dev server
    - Test submitting URL and question
    - Verify task status polling
    - Verify AI answer display

19. **Error handling**
    - Add proper error messages throughout
    - Test failure scenarios
    - Improve user feedback

20. **Documentation**
    - Create README.md with setup instructions
    - Document environment variables
    - Add usage examples

Should I proceed with this plan?