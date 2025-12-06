import 'dotenv/config';
import { Worker } from 'bullmq';
import { processScraperJob } from './scraper.processor';

const redisConnection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
};

console.log('Starting scraper worker...');
console.log(`Connecting to Redis at ${redisConnection.host}:${redisConnection.port}`);

const worker = new Worker('scraper', processScraperJob, {
  connection: redisConnection,
  concurrency: 2,
});

worker.on('completed', (job) => {
  console.log(`[Worker] Job ${job.id} completed successfully`);
});

worker.on('failed', (job, err) => {
  console.error(`[Worker] Job ${job?.id} failed:`, err.message);
});

worker.on('error', (err) => {
  console.error('[Worker] Worker error:', err.message);
});

worker.on('ready', () => {
  console.log('[Worker] Worker is ready and listening for jobs');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('[Worker] Shutting down gracefully...');
  await worker.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('[Worker] Shutting down gracefully...');
  await worker.close();
  process.exit(0);
});

console.log('[Worker] Worker started');


