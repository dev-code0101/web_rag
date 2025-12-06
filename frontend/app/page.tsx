'use client';

import { useState } from 'react';
import { SubmissionForm } from '@/components/SubmissionForm';
import { TaskStatus } from '@/components/TaskStatus';
import { TaskResult } from '@/components/TaskResult';
import { useCreateTask } from '@/lib/hooks/useCreateTask';
import { useTaskStatus } from '@/lib/hooks/useTaskStatus';
import { Globe, AlertCircle, Plus } from 'react-feather';

export default function Home() {
  const [taskId, setTaskId] = useState<string | null>(null);
  const createTask = useCreateTask();
  const { data: task, isLoading: isLoadingTask } = useTaskStatus(taskId);

  const handleSubmit = async (url: string, question: string) => {
    try {
      const result = await createTask.mutateAsync({ url, question });
      setTaskId(result.id);
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleNewTask = () => {
    setTaskId(null);
    createTask.reset();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <header className="mb-12 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Globe size={40} className="text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
              Website Q&A
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            Ask questions about any website and get AI-powered answers
          </p>
        </header>

        <div className="space-y-8">
          {!taskId && (
            <div className="flex justify-center">
              <SubmissionForm
                onSubmit={handleSubmit}
                isSubmitting={createTask.isPending}
              />
            </div>
          )}

          {createTask.isError && (
            <div className="w-full max-w-2xl mx-auto p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="flex items-start gap-2 text-sm text-red-800 dark:text-red-200">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>
                  <span className="font-medium">Error:</span>{' '}
                  {createTask.error?.message || 'Failed to submit task. Please try again.'}
                </span>
              </p>
            </div>
          )}

          {taskId && (
            <>
              <div className="flex justify-center">
                <TaskStatus task={task || null} isLoading={isLoadingTask} />
              </div>

              {task && task.status === 'completed' && (
                <div className="flex justify-center">
                  <TaskResult task={task} />
                </div>
              )}

              {(task?.status === 'completed' || task?.status === 'failed') && (
                <div className="flex justify-center">
                  <button
                    onClick={handleNewTask}
                    className="flex items-center gap-2 px-6 py-3 bg-gray-600 text-white font-medium rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
                  >
                    <Plus size={18} />
                    Ask Another Question
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
