import { apiClient } from '@/lib/apiClient';
import type { ApiSuccessResponse } from '@/types/api.types';

export interface ServiceHealth {
  status: string;
  service: string;
  version: string;
  environment: string;
  uptimeSeconds: number;
  timestamp: string;
}

export async function fetchServiceHealth(): Promise<ServiceHealth> {
  const response = await apiClient.get<ApiSuccessResponse<ServiceHealth>>('/health');
  return response.data.data;
}
