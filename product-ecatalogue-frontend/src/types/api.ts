// ============================================
// API Types - Matches Django REST Framework Serializers
// ============================================

// Pagination wrapper (DRF default pagination)
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// ============================================
// Product Types (matches Django ProductListSerializer)
// ============================================

export interface Product {
  id: string;
  sku: string;
  title: string;
  slug: string;
  description: string | null;
  category: string;
  category_name: string;
  moq: number;
  lead_time_days: number;
  price: string | null;  // Simple price field (primary)
  price_tiers: PriceTier[] | null;  // Optional, for bulk pricing
  sample_available: boolean;
  is_in_stock: boolean;
  status: ProductStatus;
  status_display: string;
  primary_image: string | null;  // Some APIs use this
  primary_image_url: string | null;  // Some APIs use this
  tags: string[] | null;
  created_at: string;
}

export interface ProductDetail extends Product {
  description: string | null;
  category_slug: string;
  supplier: string | null;
  supplier_name: string | null;
  images: ProductImage[];
  dimensions: ProductDimensions | null;
  weight: number | null;
  branding_options: BrandingOption[] | null;
  packaging_options: PackagingOption[] | null;
  return_policy: string | null;
  inventory_qty: number | null;
  is_active: boolean;
  is_published: boolean;
  updated_at: string;
  sample_cost: string | null;
  samples_available: number;
  max_samples_per_request: number;
  can_request_sample: boolean;
  requestable_sample_count: number;
}

export type ProductStatus = 'draft' | 'published' | 'archived';

export interface PriceTier {
  min_qty: number;
  max_qty: number | null;
  unit_price: string;
  currency: string;
}

export interface ProductDimensions {
  length_mm: number | null;
  width_mm: number | null;
  height_mm: number | null;
}

export interface ProductImage {
  id: string;
  image: string;
  image_url: string;
  image_type: ImageType;
  image_type_display: string;
  alt_text: string;
  is_primary: boolean;
  sort_order: number;
  width: number | null;
  height: number | null;
}

export type ImageType = 'front' | 'back' | 'angle' | 'detail' | 'packaging' | 'lifestyle' | 'size_chart' | 'other';

export interface BrandingOption {
  method: string;
  position: string;
  max_colors: number | null;
  setup_cost: string | null;
  per_unit_cost: string | null;
}

export interface PackagingOption {
  type: string;
  description: string | null;
  additional_cost: string | null;
  is_default: boolean;
}

// ============================================
// Category Types (matches Django CategorySerializer - flat structure)
// ============================================

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  is_active: boolean;
  product_count: number;
  created_at: string;
  updated_at: string;
}

// ============================================
// Auth & User Types
// ============================================

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  phone: string;
  role: UserRole;
  company: Company;
  is_active: boolean;
  created_at: string;
}

export type UserRole = 'admin' | 'member' | 'viewer' | 'supplier_admin' | 'ops';

export interface Company {
  id: string;
  name: string;
  company_type: CompanyType;
  gst_number: string | null;
  pan_number: string | null;
  industry: string;
  website: string | null;
  address: Address | null;
  is_verified: boolean;
  status: CompanyStatus;
}

export type CompanyType = 'buyer' | 'supplier' | 'both';
export type CompanyStatus = 'pending' | 'active' | 'suspended';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
  message: string;
}

export interface RegisterData {
  // Company info
  name: string;  // Company name
  company_type?: CompanyType;
  industry?: string;
  gst_number?: string;
  
  // Admin user info
  admin_email: string;
  admin_full_name: string;
  admin_phone?: string;
  admin_password: string;
  admin_password_confirm: string;
}

export interface RegisterResponse {
  company: Company;
  user: User;
  token?: string;  // Token returned for auto-login after registration
  message: string;
}

// ============================================
// Order Types
// ============================================

export interface Order {
  id: string;
  order_number: string;
  status: OrderStatus;
  status_display: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  shipping_address: Address;
  billing_address: Address;
  items: OrderLineItem[];
  subtotal: string;
  shipping_cost: string;
  tax_amount: string;
  total_amount: string;
  customer_notes: string;
  created_at: string;
  updated_at: string;
}

export type OrderStatus =
  | 'submitted'
  | 'confirmed'
  | 'processing'
  | 'completed'
  | 'cancelled';

export interface OrderLineItem {
  id: string;
  product: Pick<Product, 'id' | 'title' | 'sku' | 'primary_image_url'>;
  quantity: number;
  unit_price: string;
  line_total: string;
  branding_details: BrandingDetails | null;
  packaging_option: string | null;
  special_instructions: string;
}

export interface Address {
  name: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  state_code: number;
  pincode: string;
  country: string;
  phone: string;
}

export interface BrandingDetails {
  method: string;
  position: string;
  colors: string[];
  logo_url: string;
}

// ============================================
// Cart Types (Client-side only)
// ============================================

export interface CartItem {
  product_id: string;
  sku: string;
  title: string;
  quantity: number;
  unit_price: number;
  image_url: string | null;
  moq: number;
  branding_details?: BrandingDetails;
  packaging_option?: string;
  special_instructions?: string;
}

// ============================================
// Checkout Types
// ============================================

export interface CheckoutData {
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  shipping_address: Address;
  billing_address?: Address;
  same_as_shipping: boolean;
  items: CheckoutItem[];
  customer_notes?: string;
}

export interface CheckoutItem {
  product_id: string;
  quantity: number;
  branding_details?: BrandingDetails;
  packaging_option?: string;
  special_instructions?: string;
}

// ============================================
// Filter Types
// ============================================

export interface ProductFilters {
  search?: string;
  category?: string;
  status?: ProductStatus;
  sample_available?: boolean;
  in_stock?: boolean;
  min_moq?: number;
  max_moq?: number;
  
  // Add these two lines to fix the error:
  min_price?: number;
  max_price?: number;

  min_lead_time?: number;
  max_lead_time?: number;
  ordering?: string;
  page?: number;
  page_size?: number;
}

// ============================================
// API Error Types
// ============================================

export interface ApiError {
  detail?: string;
  message?: string;
  errors?: Record<string, string[]>;
}

// ============================================
// Enquiry Types
// ============================================

export interface EnquiryCreateData {
  product_id: string;
  quantity: number;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  message?: string;
  branding_required?: boolean;
  branding_details?: string;
  required_by_date?: string;  // YYYY-MM-DD format
  delivery_location?: string;
}

export interface Enquiry {
  id: string;
  enquiry_number: string;
  product: string | null;
  product_title: string;
  product_sku: string;
  quantity: number;
  unit_price: string | null;
  estimated_total: string | null;
  user: string;
  company: string | null;
  company_name: string | null;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  message: string;
  branding_required: boolean;
  branding_details: string;
  required_by_date: string | null;
  delivery_location: string;
  status: EnquiryStatus;
  status_display: string;
  internal_notes: string;
  converted_order: string | null;
  created_at: string;
  updated_at: string;
  contacted_at: string | null;
  quoted_at: string | null;
}

export type EnquiryStatus = 'pending' | 'contacted' | 'quoted' | 'converted' | 'closed';

export interface EnquiryResponse {
  message: string;
  enquiry: Enquiry;
}

// ============================================
// Sample Request Types
// ============================================


export interface SampleRequestData {
  quantity: number;
  company_name: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  shipping_address: string;
  notes?: string;
}

export interface SampleRequestResponse {
  success: boolean;
  message: string;
  data: {
    product_id: string;
    product_title: string;
    quantity: number;
    remaining_samples: number;
    company_name: string;
    contact_name: string;
    contact_email: string;
  };
}