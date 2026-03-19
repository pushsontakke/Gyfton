# Product E-Catalogue Frontend - Technical Documentation

Comprehensive technical documentation for the Gyfton corporate gifting platform frontend built with Next.js 16, React 19, and TypeScript.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Architecture](#architecture)
5. [Components](#components)
6. [API Layer](#api-layer)
7. [State Management](#state-management)
8. [Type Definitions](#type-definitions)
9. [Routing](#routing)
10. [Environment Configuration](#environment-configuration)
11. [Development Guide](#development-guide)

---

## Project Overview

The **Product E-Catalogue Frontend** is a modern, production-ready frontend for the **Gyfton** corporate gifting platform. It provides a seamless user experience for:

- **Browsing Products**: View categories and products with filtering options
- **Authentication**: User login, registration, and password management
- **Cart Management**: Add products to cart with branding options
- **Checkout Flow**: Complete purchase with shipping and billing information
- **Order Management**: View order history and order details

The frontend integrates with a Django REST Framework (DRF) backend via a RESTful API.

---

## Tech Stack

| Technology          | Version  | Purpose                                     |
| ------------------- | -------- | ------------------------------------------- |
| **Next.js**         | 16.0.10  | React framework with App Router & Turbopack |
| **React**           | 19.2.1   | UI library                                  |
| **TypeScript**      | ^5       | Type safety                                 |
| **Tailwind CSS**    | v4       | Styling framework                           |
| **Zustand**         | ^5.0.9   | Client state management (cart)              |
| **TanStack Query**  | ^5.90.12 | Server state management                     |
| **Axios**           | ^1.13.2  | HTTP client                                 |
| **React Hook Form** | ^7.68.0  | Form management                             |
| **Zod**             | ^4.2.1   | Schema validation                           |
| **Radix UI**        | Various  | Accessible UI primitives                    |
| **Lucide React**    | ^0.562.0 | Icon library                                |
| **Sonner**          | ^2.0.7   | Toast notifications                         |
| **Embla Carousel**  | ^8.6.0   | Carousel component                          |
| **date-fns**        | ^4.1.0   | Date utilities                              |

---

## Project Structure

```
product-ecatalogue-frontend/
├── src/
│   ├── app/                        # Next.js App Router pages
│   │   ├── (auth)/                 # Auth route group
│   │   │   ├── login/              # Login page
│   │   │   ├── register/           # Registration page
│   │   │   ├── forgot-password/    # Password reset page
│   │   │   └── layout.tsx          # Auth layout
│   │   ├── cart/                   # Cart page
│   │   ├── categories/             # Category pages
│   │   ├── checkout/               # Checkout flow
│   │   ├── products/               # Product listing & detail
│   │   │   ├── page.tsx            # Products listing
│   │   │   └── [slug]/             # Product detail page
│   │   ├── layout.tsx              # Root layout
│   │   ├── page.tsx                # Home page
│   │   ├── loading.tsx             # Global loading state
│   │   ├── error.tsx               # Error boundary
│   │   ├── not-found.tsx           # 404 page
│   │   └── globals.css             # Global styles
│   │
│   ├── components/
│   │   ├── ui/                     # Base UI components
│   │   │   ├── badge.tsx           # Badge component
│   │   │   ├── button.tsx          # Button with variants
│   │   │   ├── card.tsx            # Card component
│   │   │   ├── input.tsx           # Form input
│   │   │   ├── loading-screen.tsx  # Full-screen loader
│   │   │   └── skeleton.tsx        # Skeleton placeholder
│   │   ├── layout/                 # Layout components
│   │   │   ├── header.tsx          # Site header with auth
│   │   │   ├── footer.tsx          # Site footer
│   │   │   └── index.ts            # Barrel export
│   │   ├── home/                   # Home page sections
│   │   │   ├── hero-carousel.tsx   # Hero banner carousel
│   │   │   ├── categories-section.tsx
│   │   │   ├── featured-products.tsx
│   │   │   ├── gifting-solutions.tsx
│   │   │   ├── stats-section.tsx
│   │   │   └── index.ts            # Barrel export
│   │   └── products/               # Product-related components
│   │
│   ├── lib/
│   │   ├── api/                    # API layer
│   │   │   ├── client.ts           # Axios instance with interceptors
│   │   │   ├── auth.ts             # Authentication endpoints
│   │   │   ├── products.ts         # Products & categories endpoints
│   │   │   ├── orders.ts           # Order endpoints
│   │   │   ├── enquiries.ts        # Enquiry endpoints
│   │   │   └── index.ts            # Barrel export
│   │   └── utils.ts                # Utility functions (cn, formatters)
│   │
│   ├── hooks/
│   │   ├── use-queries.ts          # TanStack Query hooks
│   │   └── index.ts                # Barrel export
│   │
│   ├── providers/
│   │   ├── query-provider.tsx      # TanStack Query provider
│   │   └── index.ts                # Barrel export
│   │
│   ├── stores/
│   │   ├── cart-store.ts           # Zustand cart store
│   │   └── index.ts                # Barrel export
│   │
│   ├── types/
│   │   ├── api.ts                  # All TypeScript interfaces
│   │   └── index.ts                # Barrel export
│   │
│   └── global.d.ts                 # Global type declarations
│
├── public/                         # Static assets
├── .env                            # Environment variables
├── next.config.ts                  # Next.js configuration
├── tsconfig.json                   # TypeScript configuration
├── package.json                    # Dependencies & scripts
└── README.md                       # Project overview
```

---

## Architecture

### Overview Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Next.js App                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   ┌──────────────┐    ┌──────────────┐    ┌──────────────┐     │
│   │    Pages     │    │  Components  │    │   Layouts    │     │
│   │  (app/*.tsx) │◄──►│ (components/)│◄──►│  (layout.tsx)│     │
│   └──────────────┘    └──────────────┘    └──────────────┘     │
│          │                   │                   │              │
│          ▼                   ▼                   ▼              │
│   ┌─────────────────────────────────────────────────────┐      │
│   │                      Hooks                           │      │
│   │           (TanStack Query + Custom Hooks)           │      │
│   └─────────────────────────────────────────────────────┘      │
│          │                                       │              │
│          ▼                                       ▼              │
│   ┌──────────────┐                       ┌──────────────┐      │
│   │   API Layer  │                       │   Stores     │      │
│   │   (Axios)    │                       │  (Zustand)   │      │
│   └──────────────┘                       └──────────────┘      │
│          │                                       │              │
└──────────┼───────────────────────────────────────┼──────────────┘
           │                                       │
           ▼                                       ▼
    ┌──────────────┐                       ┌──────────────┐
    │ Django API   │                       │ localStorage │
    │ (Backend)    │                       │ (Cart State) │
    └──────────────┘                       └──────────────┘
```

### Data Flow

1. **Server State (TanStack Query)**
   - Products, categories, orders fetched from API
   - Automatic caching and revalidation
   - Optimistic updates for mutations

2. **Client State (Zustand)**
   - Cart items stored in localStorage
   - Persists across sessions
   - Optimized re-renders via selectors

3. **Form State (React Hook Form)**
   - Controlled form inputs
   - Zod schema validation
   - Error handling

---

## Components

### UI Components (`src/components/ui/`)

| Component         | File                 | Description                                                                              |
| ----------------- | -------------------- | ---------------------------------------------------------------------------------------- |
| **Button**        | `button.tsx`         | Configurable button with variants (default, outline, ghost, link, destructive) and sizes |
| **Card**          | `card.tsx`           | Card container with header, content, and footer slots                                    |
| **Input**         | `input.tsx`          | Styled form input with error states                                                      |
| **Badge**         | `badge.tsx`          | Status badges with color variants                                                        |
| **Skeleton**      | `skeleton.tsx`       | Loading placeholder animation                                                            |
| **LoadingScreen** | `loading-screen.tsx` | Full-page loading indicator                                                              |

### Layout Components (`src/components/layout/`)

| Component  | File         | Description                                                                     |
| ---------- | ------------ | ------------------------------------------------------------------------------- |
| **Header** | `header.tsx` | Navigation header with logo, user authentication dropdown, logout functionality |
| **Footer** | `footer.tsx` | Site footer with links and company info                                         |

### Home Page Components (`src/components/home/`)

| Component             | File                     | Description                                  |
| --------------------- | ------------------------ | -------------------------------------------- |
| **HeroCarousel**      | `hero-carousel.tsx`      | Auto-playing hero banner with Embla Carousel |
| **CategoriesSection** | `categories-section.tsx` | Grid display of product categories           |
| **FeaturedProducts**  | `featured-products.tsx`  | Highlighted product grid with add-to-cart    |
| **GiftingSolutions**  | `gifting-solutions.tsx`  | Marketing section for gifting services       |
| **StatsSection**      | `stats-section.tsx`      | Trust indicators and company statistics      |

---

## API Layer

### API Client (`src/lib/api/client.ts`)

Configured Axios instance with:

- **Base URL**: From `NEXT_PUBLIC_API_URL` environment variable
- **Timeout**: 15 seconds
- **Request Interceptor**: Attaches `Token` auth header from localStorage
- **Response Interceptor**: Handles 401 errors with redirect to login

```typescript
// Helper functions
isAuthenticated(): boolean      // Check if user is logged in
getAuthToken(): string | null   // Get stored auth token
setAuthToken(token: string)     // Store auth token
clearAuthToken()                // Remove auth token
```

### Authentication API (`src/lib/api/auth.ts`)

| Method                   | Endpoint                                    | Description                       |
| ------------------------ | ------------------------------------------- | --------------------------------- |
| `login()`                | `POST /api/v1/auth/login/`                  | User login, stores token          |
| `register()`             | `POST /api/v1/auth/register/`               | Company + admin user registration |
| `logout()`               | `POST /api/v1/auth/logout/`                 | User logout, clears token         |
| `me()`                   | `GET /api/v1/auth/me/`                      | Get current user profile          |
| `updateProfile()`        | `PATCH /api/v1/auth/me/`                    | Update user profile               |
| `getCompany()`           | `GET /api/v1/auth/company/`                 | Get user's company                |
| `updateCompany()`        | `PATCH /api/v1/auth/company/`               | Update company details            |
| `changePassword()`       | `POST /api/v1/auth/password/change/`        | Change password                   |
| `requestPasswordReset()` | `POST /api/v1/auth/password/reset/`         | Request password reset            |
| `confirmPasswordReset()` | `POST /api/v1/auth/password/reset/confirm/` | Confirm password reset            |

### Products API (`src/lib/api/products.ts`)

| Method                        | Endpoint                                       | Description                |
| ----------------------------- | ---------------------------------------------- | -------------------------- |
| `productsApi.list()`          | `GET /api/v1/products`                         | List products with filters |
| `productsApi.detail()`        | `GET /api/v1/product/<slug>`                   | Get product by slug        |
| `productsApi.search()`        | `GET /api/v1/products?search=`                 | Search products            |
| `productsApi.requestSample()` | `POST /api/v1/products/<slug>/request-sample/` | Request product sample     |
| `categoriesApi.list()`        | `GET /api/v1/categories`                       | List all categories        |
| `categoriesApi.detail()`      | `GET /api/v1/category/<slug>`                  | Get category by slug       |

### Orders API (`src/lib/api/orders.ts`)

| Method                    | Endpoint                            | Description             |
| ------------------------- | ----------------------------------- | ----------------------- |
| `ordersApi.checkout()`    | `POST /api/v1/orders/checkout/`     | Create order from cart  |
| `ordersApi.list()`        | `GET /api/v1/orders/`               | List user's orders      |
| `ordersApi.detail()`      | `GET /api/v1/orders/<id>/`          | Get order details       |
| `ordersApi.cancel()`      | `POST /api/v1/orders/<id>/cancel/`  | Cancel order            |
| `adminOrdersApi.list()`   | `GET /api/v1/orders/admin/`         | Admin: list all orders  |
| `adminOrdersApi.stats()`  | `GET /api/v1/orders/admin/stats/`   | Admin: order statistics |
| `adminOrdersApi.update()` | `PATCH /api/v1/orders/<id>/update/` | Admin: update order     |

### Enquiries API (`src/lib/api/enquiries.ts`)

| Method                  | Endpoint                  | Description            |
| ----------------------- | ------------------------- | ---------------------- |
| `enquiriesApi.create()` | `POST /api/v1/enquiries/` | Create product enquiry |

---

## State Management

### Cart Store (`src/stores/cart-store.ts`)

Zustand store with localStorage persistence for shopping cart.

#### State

```typescript
interface CartState {
  items: CartItem[]; // Array of cart items
  isOpen: boolean; // Cart drawer visibility
}
```

#### Actions

| Action             | Description                       |
| ------------------ | --------------------------------- |
| `addItem()`        | Add product to cart, respects MOQ |
| `updateQuantity()` | Update item quantity (min: MOQ)   |
| `updateItem()`     | Partial update of cart item       |
| `removeItem()`     | Remove item from cart             |
| `clearCart()`      | Empty the cart                    |
| `setIsOpen()`      | Control cart drawer               |
| `toggleCart()`     | Toggle cart drawer                |
| `getTotalItems()`  | Sum of all quantities             |
| `getTotalPrice()`  | Sum of all line totals            |

#### Selector Hooks

```typescript
useCartTotalItems(); // Total item count
useCartTotalAmount(); // Total cart value
useCartIsEmpty(); // Boolean: cart empty?
useCartItem(productId); // Get specific item
useIsInCart(productId); // Boolean: in cart?
```

### Query Hooks (`src/hooks/use-queries.ts`)

TanStack Query hooks for server state management.

#### Query Keys

```typescript
queryKeys.categories.all; // All categories
queryKeys.categories.detail(slug); // Single category
queryKeys.products.all; // All products
queryKeys.products.list(filters); // Filtered products
queryKeys.products.byCategory(slug); // Products by category
queryKeys.products.detail(slug); // Single product
queryKeys.products.search(query); // Search results
```

#### Available Hooks

| Hook                          | Description                   |
| ----------------------------- | ----------------------------- |
| `useCategories()`             | Fetch all categories          |
| `useCategory(slug)`           | Fetch single category         |
| `useProducts(filters?)`       | Fetch products with filters   |
| `useProductsByCategory(slug)` | Fetch products in category    |
| `useProduct(slug)`            | Fetch single product detail   |
| `useProductSearch(query)`     | Search products (min 2 chars) |

---

## Type Definitions

All TypeScript interfaces are defined in `src/types/api.ts` to match Django REST Framework serializers.

### Product Types

```typescript
Product; // Product list item
ProductDetail; // Full product with images, branding options
ProductStatus; // 'draft' | 'published' | 'archived'
PriceTier; // Bulk pricing tier
ProductDimensions; // Length, width, height in mm
ProductImage; // Image with type, alt text, dimensions
ImageType; // 'front' | 'back' | 'angle' | 'detail' | etc.
BrandingOption; // Logo placement options
PackagingOption; // Packaging choices
```

### Category Types

```typescript
Category; // Category with product count
```

### User & Auth Types

```typescript
User; // User profile
UserRole; // 'admin' | 'member' | 'viewer' | 'supplier_admin' | 'ops'
Company; // Company details
CompanyType; // 'buyer' | 'supplier' | 'both'
CompanyStatus; // 'pending' | 'active' | 'suspended'
LoginCredentials; // Email + password
LoginResponse; // Token + user
RegisterData; // Company + admin registration
RegisterResponse; // Created company + user
```

### Order Types

```typescript
Order; // Order with items, addresses, totals
OrderStatus; // 'submitted' | 'confirmed' | 'processing' | 'completed' | 'cancelled'
OrderLineItem; // Line item with product, quantity, branding
Address; // Shipping/billing address
BrandingDetails; // Logo branding for order item
```

### Cart & Checkout Types

```typescript
CartItem; // Client-side cart item
CheckoutData; // Checkout form data
CheckoutItem; // Item for checkout submission
```

### Filter Types

```typescript
ProductFilters; // Search, category, price range, MOQ, stock, etc.
```

### Enquiry Types

```typescript
Enquiry; // Product enquiry
EnquiryStatus; // 'pending' | 'contacted' | 'quoted' | 'converted' | 'closed'
EnquiryCreateData; // Create enquiry request
EnquiryResponse; // Enquiry response
```

### Sample Request Types

```typescript
SampleRequestData; // Sample request form data
SampleRequestResponse; // Sample request response
```

---

## Routing

### App Router Structure

| Route                | Page                                  | Description                                        |
| -------------------- | ------------------------------------- | -------------------------------------------------- |
| `/`                  | `app/page.tsx`                        | Home page with hero, categories, featured products |
| `/login`             | `app/(auth)/login/page.tsx`           | User login form                                    |
| `/register`          | `app/(auth)/register/page.tsx`        | Company registration form                          |
| `/forgot-password`   | `app/(auth)/forgot-password/page.tsx` | Password reset request                             |
| `/products`          | `app/products/page.tsx`               | Product listing with filters                       |
| `/products/[slug]`   | `app/products/[slug]/page.tsx`        | Product detail page                                |
| `/categories`        | `app/categories/page.tsx`             | Category listing                                   |
| `/categories/[slug]` | `app/categories/[slug]/page.tsx`      | Category products                                  |
| `/cart`              | `app/cart/page.tsx`                   | Shopping cart                                      |
| `/checkout`          | `app/checkout/page.tsx`               | Checkout flow                                      |

### Special Pages

| Page          | File                | Description            |
| ------------- | ------------------- | ---------------------- |
| **Loading**   | `app/loading.tsx`   | Global loading spinner |
| **Error**     | `app/error.tsx`     | Error boundary UI      |
| **Not Found** | `app/not-found.tsx` | 404 page               |

### Route Groups

- `(auth)` - Authentication pages share a common layout without main header

---

## Environment Configuration

### Required Variables

Create `.env.local` with:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:8000

# App URL (for metadata)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Production

```env
NEXT_PUBLIC_API_URL=https://api.gyfton.com
NEXT_PUBLIC_APP_URL=https://gyfton.com
```

---

## Development Guide

### Prerequisites

- Node.js 20+
- npm or pnpm
- Running Django backend (product-ecatalogue-backend)

### Getting Started

```bash
# Install dependencies
npm install

# Start development server (with Turbopack)
npm run dev

# Open http://localhost:3000
```

### Available Scripts

| Script       | Command              | Description                     |
| ------------ | -------------------- | ------------------------------- |
| `dev`        | `npm run dev`        | Start dev server with Turbopack |
| `build`      | `npm run build`      | Production build                |
| `start`      | `npm run start`      | Start production server         |
| `lint`       | `npm run lint`       | Run ESLint                      |
| `type-check` | `npm run type-check` | Run TypeScript compiler         |

### Backend Integration

Ensure Django backend has CORS configured:

```python
# settings.py
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
]
```

### Design System

#### Colors

| Type          | Colors                        |
| ------------- | ----------------------------- |
| **Primary**   | Magenta/Purple (#c026d3 main) |
| **Secondary** | Gold (#f59e0b)                |
| **Neutral**   | Gray scale                    |
| **Success**   | Green                         |
| **Error**     | Red                           |

#### Typography

| Usage                | Font    |
| -------------------- | ------- |
| **Display/Headings** | Sora    |
| **Body**             | DM Sans |

#### Responsive Breakpoints

| Breakpoint | Width                  |
| ---------- | ---------------------- |
| `sm`       | 640px                  |
| `md`       | 768px                  |
| `lg`       | 1024px                 |
| `xl`       | 1280px                 |
| `2xl`      | 1400px (container max) |

---

## License

Proprietary - Gyfton
