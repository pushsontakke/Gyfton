/**
 * Enquiries API
 * 
 * API functions for enquiry/quote requests.
 */

import { apiClient } from './client';
import type { EnquiryCreateData, Enquiry, EnquiryResponse, PaginatedResponse } from '@/types';

const ENQUIRIES_BASE = '/api/v1';

export const enquiriesApi = {
  /**
   * Create a new enquiry/quote request
   */
  create: (data: EnquiryCreateData) => 
    apiClient.post<EnquiryResponse>(`${ENQUIRIES_BASE}/`, data),

  /**
   * List user's enquiries
   */
  list: (params?: { page?: number; page_size?: number }) =>
    apiClient.get<PaginatedResponse<Enquiry>>(`${ENQUIRIES_BASE}/list/`, { params }),

  /**
   * Get enquiry detail
   */
  getById: (id: string) =>
    apiClient.get<Enquiry>(`${ENQUIRIES_BASE}/${id}/`),
};

export default enquiriesApi;