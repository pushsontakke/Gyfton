import apiClient from './client';
import type {
  Product,
  ProductDetail,
  PaginatedResponse,
  ProductFilters,
  Category,
  SampleRequestData,
  SampleRequestResponse,
} from '@/types';

/**
 * Products API endpoints
 * Matches Django backend: /api/v1/products, /api/v1/product/<slug>
 */
export const productsApi = {
  /**
   * List products with optional filters
   * GET /api/v1/products
   */
  list: (filters?: ProductFilters) =>
    apiClient.get<PaginatedResponse<Product>>('/api/v1/products', {
      params: filters,
    }),

  /**
   * Get single product detail by slug
   * GET /api/v1/product/<slug>
   */
  detail: (slug: string) =>
    apiClient.get<ProductDetail>(`/api/v1/product/${slug}`),

  /**
   * Search products
   * GET /api/v1/products?search=<query>
   */
  search: (query: string, limit = 10) =>
    apiClient.get<PaginatedResponse<Product>>('/api/v1/products', {
      params: { search: query, page_size: limit },
    }),
  requestSample: (slug: string, data: SampleRequestData) =>
    apiClient.post<SampleRequestResponse>(`/api/v1/products/${slug}/request-sample/`, data),
};

/**
 * Categories API endpoints
 * Matches Django backend: /api/v1/categories, /api/v1/category/<slug>
 */
export const categoriesApi = {
  /**
   * List all categories (flat structure)
   * GET /api/v1/categories
   */
  list: () =>
    apiClient.get<Category[]>('/api/v1/categories'),

  /**
   * Get category detail
   * GET /api/v1/category/<slug>
   */
  detail: (slug: string) =>
    apiClient.get<Category>(`/api/v1/category/${slug}`),
};
