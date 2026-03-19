# Product E-Catalogue Frontend

A modern, production-ready frontend for the **Gyfton** corporate gifting platform built with Next.js 16, React 19, and Tailwind CSS v4.

## 🚀 Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **React:** 19 (Stable)
- **Styling:** Tailwind CSS v4
- **UI Components:** Custom components with Radix UI primitives
- **State Management:**
  - TanStack Query (server state)
  - Zustand (client state - cart)
- **Forms:** React Hook Form + Zod validation
- **HTTP Client:** Axios with interceptors
- **Fonts:** DM Sans + Sora (Google Fonts)

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/             # Auth route group (login, register, forgot-password)
│   ├── cart/               # Cart page
│   ├── categories/         # Category pages
│   ├── checkout/           # Checkout flow
│   ├── products/           # Product listing & detail
│   │   ├── page.tsx        # Products listing
│   │   └── [slug]/         # Product detail page
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Home page
│   ├── loading.tsx         # Global loading state
│   ├── error.tsx           # Error boundary
│   └── not-found.tsx       # 404 page
│
├── components/
│   ├── ui/                 # Base UI components
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   ├── badge.tsx
│   │   ├── skeleton.tsx
│   │   └── loading-screen.tsx
│   ├── layout/             # Layout components
│   │   ├── header.tsx
│   │   └── footer.tsx
│   ├── home/               # Home page sections
│   │   ├── hero-carousel.tsx
│   │   ├── categories-section.tsx
│   │   ├── featured-products.tsx
│   │   ├── gifting-solutions.tsx
│   │   └── stats-section.tsx
│   └── products/           # Product components
│
├── lib/
│   ├── api/                # API layer
│   │   ├── client.ts       # Axios instance with auth interceptors
│   │   ├── auth.ts         # Auth endpoints
│   │   ├── products.ts     # Product & category endpoints
│   │   ├── orders.ts       # Order endpoints
│   │   └── enquiries.ts    # Enquiry endpoints
│   └── utils.ts            # Utility functions
│
├── hooks/
│   └── use-queries.ts      # TanStack Query hooks
│
├── providers/
│   └── query-provider.tsx  # TanStack Query provider
│
├── stores/
│   └── cart-store.ts       # Cart state (Zustand with persistence)
│
└── types/
    └── api.ts              # TypeScript types (matches DRF)
```

## 📖 Documentation

For comprehensive technical documentation including architecture, components, API layer, and type definitions, see [**DOCUMENTATION.md**](./DOCUMENTATION.md).

## 🎨 Design System

### Brand Colors

```css
Primary (Magenta/Purple):
- 500: #d946ef
- 600: #c026d3  (Main brand)
- 700: #a21caf

Secondary (Gold):
- 400: #fbbf24
- 500: #f59e0b
```

### Typography

- **Display Font:** Sora (headings)
- **Body Font:** DM Sans (body text)

## 🛠️ Getting Started

### Prerequisites

- Node.js 20+
- npm or pnpm
- Running Django backend (product-ecatalogue-backend)

### Installation

```bash
# Clone or copy the frontend directory
cd product-ecatalogue-frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Start development server (with Turbopack)
npm run dev
```

### Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 🔗 Backend Integration

This frontend is designed to work with the Django REST Framework backend. Ensure CORS is configured:

```python
# settings.py
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
]
```

### API Endpoints Used

| Endpoint                   | Description          |
| -------------------------- | -------------------- |
| `/api/v1/auth/login/`      | User login           |
| `/api/v1/auth/register/`   | Company registration |
| `/api/v1/products/`        | Product listing      |
| `/api/v1/product/{slug}/`  | Product detail       |
| `/api/v1/categories/`      | Categories           |
| `/api/v1/orders/checkout/` | Create order         |
| `/api/v1/orders/`          | Order history        |

## 📦 Available Scripts

```bash
# Development with Turbopack
npm run dev

# Production build
npm run build

# Start production server
npm start

# Linting
npm run lint

# Type checking
npm run type-check
```

## 📱 Responsive Design

The design is mobile-first with breakpoints:

- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px
- `2xl`: 1400px (container max-width)

## 🎯 Features

### Implemented ✅

- Home page with hero carousel
- Category browsing
- Featured products grid
- Product listing with filters
- Product detail page with sample requests
- Cart state management with persistence
- User authentication (login/register/logout)
- Checkout flow
- API client with auth interceptors
- Type definitions matching backend
- Loading states & error boundaries
- 404 page

### Coming Soon 🔜

- Order history page
- User profile management
- Advanced search functionality

## 📄 License

Proprietary - Gyfton
