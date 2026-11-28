import { apiClient } from '@/lib/apiClient';
import type { ApiSuccessResponse } from '@/types/api.types';
import type { Category } from '@/types/category.types';

export async function fetchCategories(): Promise<{
  categories: Category[];
  total: number;
}> {
  const response = await apiClient.get<ApiSuccessResponse<Category[], { total: number }>>(
    '/categories'
  );
  return {
    categories: response.data.data,
    total: response.data.meta?.total ?? response.data.data.length,
  };
}

export async function fetchCategoryBySlug(slug: string): Promise<Category> {
  const response = await apiClient.get<ApiSuccessResponse<Category>>(`/categories/${slug}`);
  return response.data.data;
}
