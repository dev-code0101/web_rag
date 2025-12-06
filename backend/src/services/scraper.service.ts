import { chromium } from 'playwright';

export interface ScrapedContent {
  title: string;
  text: string;
  url: string;
}

export async function scrapeWebsite(url: string): Promise<ScrapedContent> {
  const browser = await chromium.launch({
    headless: true,
  });

  try {
    const context = await browser.newContext({
      userAgent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    });

    const page = await context.newPage();

    // Set timeout for navigation
    await page.goto(url, {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });

    // Wait for main content to load
    await page.waitForTimeout(2000);

    // Extract page title
    const title = await page.title();

    // Extract text content, removing scripts, styles, and unnecessary elements
    const text = await page.evaluate(() => {
      // Remove script and style elements
      const elementsToRemove = document.querySelectorAll(
        'script, style, nav, header, footer, aside, noscript, iframe'
      );
      elementsToRemove.forEach((el) => el.remove());

      // Get main content or body text
      const mainContent =
        document.querySelector('main') ||
        document.querySelector('article') ||
        document.querySelector('[role="main"]') ||
        document.body;

      // Get text and clean it up
      const rawText = mainContent?.innerText || '';

      // Clean up whitespace
      return rawText
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .join('\n')
        .slice(0, 15000); // Limit content length for API
    });

    return {
      title,
      text,
      url,
    };
  } finally {
    await browser.close();
  }
}


