import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface CreateTaskRequest {
  url: string;
  question: string;
}

export interface TaskResponse {
  id: string;
  url: string;
  question: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  answer: string | null;
  error: string | null;
  createdAt: string;
  updatedAt: string;
}

export const api = {
  /**
   * Submit a new task with URL and question
   */
  createTask: async (data: CreateTaskRequest): Promise<TaskResponse> => {
    const response = await apiClient.post<TaskResponse>('/api/tasks', data);
    return response.data;
  },

  /**
   * Get task status and result by ID
   */
  getTask: async (id: string): Promise<TaskResponse> => {
    const response = await apiClient.get<TaskResponse>(`/api/tasks/${id}`);
    return response.data;
  },
};


