import apiClient from './client';
import type {
  Order,
  PaginatedResponse,
  CheckoutData,
} from '@/types';

/**
 * Orders API endpoints
 * Matches Django backend: /api/v1/orders/
 */
export const ordersApi = {
  /**
   * Create order from checkout
   * POST /api/v1/orders/checkout/
   */
  checkout: (data: CheckoutData) =>
    apiClient.post<Order>('/api/v1/orders/checkout/', data),

  /**
   * List user's orders
   * GET /api/v1/orders/
   */
  list: (page = 1, pageSize = 10) =>
    apiClient.get<PaginatedResponse<Order>>('/api/v1/orders/', {
      params: { page, page_size: pageSize },
    }),

  /**
   * Get order detail
   * GET /api/v1/orders/{id}/
   */
  detail: (orderId: string) =>
    apiClient.get<Order>(`/api/v1/orders/${orderId}/`),

  /**
   * Cancel order
   * POST /api/v1/orders/{id}/cancel/
   */
  cancel: (orderId: string) =>
    apiClient.post<Order>(`/api/v1/orders/${orderId}/cancel/`),
};

/**
 * Admin Orders API (for ops team)
 */
export const adminOrdersApi = {
  /**
   * List all orders (admin)
   * GET /api/v1/orders/admin/
   */
  list: (params?: {
    page?: number;
    page_size?: number;
    status?: string;
    search?: string;
  }) =>
    apiClient.get<PaginatedResponse<Order>>('/api/v1/orders/admin/', { params }),

  /**
   * Get order statistics
   * GET /api/v1/orders/admin/stats/
   */
  stats: () =>
    apiClient.get<{
      total_orders: number;
      total_revenue: string;
      orders_by_status: Record<string, number>;
    }>('/api/v1/orders/admin/stats/'),

  /**
   * Update order (admin)
   * PATCH /api/v1/orders/{id}/update/
   */
  update: (orderId: string, data: Partial<Order>) =>
    apiClient.patch<Order>(`/api/v1/orders/${orderId}/update/`, data),
};