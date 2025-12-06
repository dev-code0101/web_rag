import { eq } from 'drizzle-orm';
import { db } from '../db';
import { tasks, Task, NewTask } from '../db/schema';

export async function createTask(data: { url: string; question: string }): Promise<Task> {
  const [task] = await db
    .insert(tasks)
    .values({
      url: data.url,
      question: data.question,
      status: 'pending',
    })
    .returning();

  return task;
}

export async function getTaskById(id: string): Promise<Task | null> {
  const [task] = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
  return task || null;
}

export async function updateTaskStatus(
  id: string,
  status: Task['status'],
  data?: { answer?: string; error?: string }
): Promise<Task | null> {
  const [task] = await db
    .update(tasks)
    .set({
      status,
      answer: data?.answer,
      error: data?.error,
      updatedAt: new Date(),
    })
    .where(eq(tasks.id, id))
    .returning();

  return task || null;
}

export async function getAllTasks(): Promise<Task[]> {
  return db.select().from(tasks).orderBy(tasks.createdAt);
}


