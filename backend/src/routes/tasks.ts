import { Router, Request, Response } from 'express';
import { createTask, getTaskById } from '../services/db.service';
import { addScraperJob } from '../jobs/queue';

const router = Router();

// POST /api/tasks - Create a new task
router.post('/', async (req: Request, res: Response) => {
  try {
    const { url, question } = req.body;

    // Validate input
    if (!url || !question) {
      return res.status(400).json({
        error: 'Missing required fields: url and question are required',
      });
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      return res.status(400).json({
        error: 'Invalid URL format',
      });
    }

    // Create task in database
    const task = await createTask({ url, question });

    // Queue the scraping job
    await addScraperJob({
      taskId: task.id,
      url: task.url,
      question: task.question,
    });

    // Return task with 201 Created status
    res.status(201).json({
      id: task.id,
      url: task.url,
      question: task.question,
      status: task.status,
      answer: task.answer,
      error: task.error,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    });
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /api/tasks/:id - Get task by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const task = await getTaskById(id);

    if (!task) {
      return res.status(404).json({
        error: 'Task not found',
      });
    }

    res.json({
      id: task.id,
      url: task.url,
      question: task.question,
      status: task.status,
      answer: task.answer,
      error: task.error,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    });
  } catch (error) {
    console.error('Error fetching task:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;


