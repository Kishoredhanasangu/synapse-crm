import { apiClient } from './apiClient';

export interface HealthResponse {
  success: boolean;
  message: string;
}

export async function fetchBackendHealth(): Promise<HealthResponse> {
  const { data } = await apiClient.get<HealthResponse>('/health');
  return data;
}
