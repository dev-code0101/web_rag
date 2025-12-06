import { Queue } from 'bullmq';

const redisConnection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
};

export const scraperQueue = new Queue('scraper', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
    removeOnComplete: 100,
    removeOnFail: 50,
  },
});

export interface ScraperJobData {
  taskId: string;
  url: string;
  question: string;
}

export async function addScraperJob(data: ScraperJobData) {
  return scraperQueue.add('scrape-and-answer', data, {
    jobId: data.taskId,
  });
}


