'use client';

import { TaskResponse } from '@/lib/api';
import { Loader, Clock, CheckCircle, XCircle, Link, HelpCircle, AlertCircle } from 'react-feather';

interface TaskStatusProps {
  task: TaskResponse | null;
  isLoading: boolean;
}

export function TaskStatus({ task, isLoading }: TaskStatusProps) {
  if (isLoading && !task) {
    return (
      <div className="w-full max-w-2xl p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <Loader size={20} className="animate-spin text-blue-600" />
          <span className="text-gray-700 dark:text-gray-300">Loading task status...</span>
        </div>
      </div>
    );
  }

  if (!task) {
    return null;
  }

  const getStatusConfig = (status: TaskResponse['status']) => {
    switch (status) {
      case 'pending':
        return {
          color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
          text: 'Pending',
          icon: Clock,
        };
      case 'processing':
        return {
          color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
          text: 'Processing',
          icon: Loader,
        };
      case 'completed':
        return {
          color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
          text: 'Completed',
          icon: CheckCircle,
        };
      case 'failed':
        return {
          color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
          text: 'Failed',
          icon: XCircle,
        };
      default:
        return {
          color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
          text: status,
          icon: Clock,
        };
    }
  };

  const statusConfig = getStatusConfig(task.status);
  const StatusIcon = statusConfig.icon;

  return (
    <div className="w-full max-w-2xl p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Task Status
          </h3>
          <span
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${statusConfig.color}`}
          >
            <StatusIcon
              size={14}
              className={task.status === 'processing' ? 'animate-spin' : ''}
            />
            {statusConfig.text}
          </span>
        </div>

        {task.status === 'processing' && (
          <div className="flex items-center space-x-3">
            <Loader size={16} className="animate-spin text-blue-600" />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Scraping website and generating answer...
            </span>
          </div>
        )}

        <div className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
          <p className="flex items-start gap-2">
            <Link size={16} className="mt-0.5 text-gray-400 shrink-0" />
            <span>
              <span className="font-medium">URL:</span> {task.url}
            </span>
          </p>
          <p className="flex items-start gap-2">
            <HelpCircle size={16} className="mt-0.5 text-gray-400 shrink-0" />
            <span>
              <span className="font-medium">Question:</span> {task.question}
            </span>
          </p>
        </div>

        {task.error && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="flex items-start gap-2 text-sm text-red-800 dark:text-red-200">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>
                <span className="font-medium">Error:</span> {task.error}
              </span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}


