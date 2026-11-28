import { useQuery } from '@tanstack/react-query';
import { fetchCategories, fetchCategoryBySlug } from '@/services/categoryService';

export const categoryKeys = {
  all: ['categories'] as const,
  detail: (slug: string) => ['categories', slug] as const,
};

export function useCategoriesQuery() {
  return useQuery({
    queryKey: categoryKeys.all,
    queryFn: fetchCategories,
  });
}

export function useCategoryQuery(slug: string) {
  return useQuery({
    queryKey: categoryKeys.detail(slug),
    queryFn: () => fetchCategoryBySlug(slug),
    enabled: Boolean(slug),
  });
}
