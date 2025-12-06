'use client';

import { TaskResponse } from '@/lib/api';
import { MessageCircle, Clock } from 'react-feather';

interface TaskResultProps {
  task: TaskResponse;
}

export function TaskResult({ task }: TaskResultProps) {
  if (task.status !== 'completed' || !task.answer) {
    return null;
  }

  return (
    <div className="w-full max-w-2xl p-6 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
      <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white mb-4">
        <MessageCircle size={20} className="text-blue-600" />
        AI Answer
      </h3>
      <div className="prose prose-sm max-w-none dark:prose-invert">
        <div className="whitespace-pre-wrap text-gray-700 dark:text-gray-300 leading-relaxed">
          {task.answer}
        </div>
      </div>
      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <p className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
          <Clock size={14} />
          Completed at: {new Date(task.updatedAt).toLocaleString()}
        </p>
      </div>
    </div>
  );
}


