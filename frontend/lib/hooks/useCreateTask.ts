import { useMutation } from '@tanstack/react-query';
import { api, CreateTaskRequest, TaskResponse } from '../api';

export function useCreateTask() {
  return useMutation<TaskResponse, Error, CreateTaskRequest>({
    mutationFn: (data: CreateTaskRequest) => api.createTask(data),
  });
}


