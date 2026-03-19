import { useQuery } from '@tanstack/react-query';
import { categoriesApi, productsApi } from '@/lib/api';
import type { Category, Product, ProductDetail, ProductFilters, PaginatedResponse } from '@/types';

// ============================================
// Query Keys - Centralized for cache management
// ============================================

export const queryKeys = {
  categories: {
    all: ['categories'] as const,
    detail: (slug: string) => ['categories', slug] as const,
  },
  products: {
    all: ['products'] as const,
    list: (filters?: ProductFilters) => ['products', 'list', filters] as const,
    byCategory: (categorySlug: string) => ['products', 'category', categorySlug] as const,
    detail: (slug: string) => ['products', slug] as const,
    search: (query: string) => ['products', 'search', query] as const,
  },
};

// ============================================
// Category Hooks
// ============================================

/**
 * Fetch all categories
 */
export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: async () => {
      const response = await categoriesApi.list();
      return response.data;
    },
  });
}

/**
 * Fetch single category by slug
 */
export function useCategory(slug: string) {
  return useQuery({
    queryKey: queryKeys.categories.detail(slug),
    queryFn: async () => {
      const response = await categoriesApi.detail(slug);
      return response.data;
    },
    enabled: !!slug,
  });
}

// ============================================
// Product Hooks
// ============================================

/**
 * Fetch products with optional filters
 */
export function useProducts(filters?: ProductFilters) {
  return useQuery({
    queryKey: queryKeys.products.list(filters),
    queryFn: async () => {
      const response = await productsApi.list(filters);
      return response.data;
    },
  });
}

/**
 * Fetch products by category slug
 * First fetches category to get ID, then fetches products
 */
export function useProductsByCategory(categorySlug: string) {
  // First get the category to obtain its ID
  const { data: category } = useCategory(categorySlug);

  return useQuery({
    queryKey: queryKeys.products.byCategory(categorySlug),
    queryFn: async () => {
      if (!category?.id) {
        return { count: 0, next: null, previous: null, results: [] };
      }
      const response = await productsApi.list({ category: category.id });
      return response.data;
    },
    enabled: !!category?.id,
  });
}

/**
 * Fetch single product by slug
 */
export function useProduct(slug: string) {
  return useQuery({
    queryKey: queryKeys.products.detail(slug),
    queryFn: async () => {
      const response = await productsApi.detail(slug);
      return response.data;
    },
    enabled: !!slug,
  });
}

/**
 * Search products
 */
export function useProductSearch(query: string, limit = 10) {
  return useQuery({
    queryKey: queryKeys.products.search(query),
    queryFn: async () => {
      const response = await productsApi.search(query, limit);
      return response.data;
    },
    enabled: query.length >= 2, // Only search when query is at least 2 chars
  });
}
