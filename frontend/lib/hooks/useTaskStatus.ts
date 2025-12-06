import { useQuery } from '@tanstack/react-query';
import { api, TaskResponse } from '../api';

export function useTaskStatus(taskId: string | null) {
  return useQuery<TaskResponse, Error>({
    queryKey: ['task', taskId],
    queryFn: () => {
      if (!taskId) throw new Error('Task ID is required');
      return api.getTask(taskId);
    },
    enabled: !!taskId,
    refetchInterval: (query) => {
      const data = query.state.data;
      // Poll every 2 seconds if task is pending or processing
      if (data?.status === 'pending' || data?.status === 'processing') {
        return 2000;
      }
      // Stop polling if completed or failed
      return false;
    },
  });
}


