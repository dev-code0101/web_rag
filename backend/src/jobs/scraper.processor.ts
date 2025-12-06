import { Job } from 'bullmq';
import { ScraperJobData } from './queue';
import { scrapeWebsite } from '../services/scraper.service';
import { generateAnswer } from '../services/ai.service';
import { updateTaskStatus } from '../services/db.service';

export async function processScraperJob(job: Job<ScraperJobData>): Promise<void> {
  const { taskId, url, question } = job.data;

  console.log(`[Job ${job.id}] Starting processing for task ${taskId}`);
  console.log(`[Job ${job.id}] URL: ${url}`);
  console.log(`[Job ${job.id}] Question: ${question}`);

  try {
    // Update status to processing
    await updateTaskStatus(taskId, 'processing');
    console.log(`[Job ${job.id}] Status updated to processing`);

    // Step 1: Scrape the website
    console.log(`[Job ${job.id}] Scraping website...`);
    await job.updateProgress(10);

    const scrapedContent = await scrapeWebsite(url);
    console.log(`[Job ${job.id}] Scraped ${scrapedContent.text.length} characters`);
    await job.updateProgress(50);

    // Step 2: Generate AI answer
    console.log(`[Job ${job.id}] Generating AI answer...`);

    const aiResponse = await generateAnswer(
      scrapedContent.text,
      scrapedContent.title,
      scrapedContent.url,
      question
    );
    console.log(`[Job ${job.id}] AI answer generated`);
    await job.updateProgress(90);

    // Step 3: Update task with answer
    await updateTaskStatus(taskId, 'completed', { answer: aiResponse.answer });
    console.log(`[Job ${job.id}] Task completed successfully`);
    await job.updateProgress(100);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    console.error(`[Job ${job.id}] Error processing task:`, errorMessage);

    // Update task with error
    await updateTaskStatus(taskId, 'failed', { error: errorMessage });

    // Re-throw to trigger BullMQ retry logic
    throw error;
  }
}


