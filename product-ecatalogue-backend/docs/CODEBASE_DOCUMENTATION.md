# Product E-Catalogue Backend - Complete Documentation

**Version:** 1.0  
**Last Updated:** January 22, 2026  
**Technology Stack:** Django 5.2.8 + Django REST Framework 3.16.1

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Project Architecture](#project-architecture)
4. [Django Applications](#django-applications)
5. [API Endpoints Reference](#api-endpoints-reference)
6. [Database Models](#database-models)
7. [Authentication & Authorization](#authentication--authorization)
8. [Installation & Setup](#installation--setup)
9. [Environment Configuration](#environment-configuration)
10. [Email Notifications](#email-notifications)

---

## 1. Project Overview

The **Product E-Catalogue Backend** is a Django-based REST API that powers a B2B product catalogue and ordering platform. It enables companies (buyers) to browse products from various suppliers, request quotes, and place orders.

### Key Features

- **Multi-tenant Company Management**: Role-based access control with buyer/supplier/partner company types
- **Product Catalogue**: Categories, pricing tiers, media support, and sample requests
- **Quote/Enquiry Workflow**: Request for quote system with email notifications
- **Order Management**: Complete checkout flow with status tracking and admin controls
- **Supplier Onboarding**: KYC verification, document management, and performance scoring
- **Authentication**: Local email/password and SSO provider support (Google, Microsoft, SAML)
- **Email Notifications**: Automated notifications for orders and enquiries

### Business Flow

1. **Supplier Onboarding**: Suppliers register, complete KYC, upload products
2. **Product Browsing**: Buyers browse catalogue, filter by category, view details
3. **Quote Requests**: Buyers request quotes for specific quantities
4. **Order Placement**: Buyers checkout with cart items
5. **Order Processing**: Operations team processes orders, updates status
6. **Fulfillment**: Suppliers fulfill orders, update delivery status

---

## 2. Technology Stack

| Component | Technology | Version |
|-----------|-----------|---------|
| Framework | Django | 5.2.8 |
| REST API | Django REST Framework | 3.16.1 |
| Database | PostgreSQL (psycopg) | 3.2.13 |
| Image Processing | Pillow | 12.0.0 |
| CORS | django-cors-headers | 4.9.0 |
| Configuration | python-decouple | 3.8 |
| WSGI Server | Gunicorn | 23.0.0 |

---

## 3. Project Architecture

### Directory Structure

```
product-ecatalogue-backend/
├── accounts/           # User & Company management
│   ├── models.py      # User, Company models
│   ├── views.py       # Auth & profile endpoints
│   ├── serializers.py # User/Company serializers
│   └── urls.py        # Auth routes
├── catalogue/          # Products & Categories
│   ├── models.py      # Product, Category, ProductImage
│   ├── views.py       # Product listing & detail
│   ├── serializers.py # Product serializers
│   └── urls.py        # Catalogue routes
├── enquiries/          # Quote requests
│   ├── models.py      # Enquiry model
│   ├── views.py       # Enquiry endpoints
│   ├── serializers.py # Enquiry serializers
│   └── urls.py        # Enquiry routes
├── orders/             # Order processing
│   ├── models.py      # Order, OrderLine models
│   ├── views.py       # Checkout & order management
│   ├── serializers.py # Order serializers
│   └── urls.py        # Order routes
├── suppliers/          # Supplier management
│   ├── models.py      # Supplier model
│   ├── views.py       # Supplier onboarding
│   ├── serializers.py # Supplier serializers
│   └── urls.py        # Supplier routes
├── project/            # Django project settings
│   ├── settings.py    # Main configuration
│   ├── urls.py        # Root URL config
│   └── .env           # Environment variables
├── utils/              # Shared utilities
│   └── emails.py      # Email notification functions
├── media/              # Uploaded files
├── manage.py           # Django management script
└── requirements.txt    # Python dependencies
```

### Design Patterns

- **MVT Pattern**: Django's Model-View-Template (API views instead of templates)
- **Repository Pattern**: Models encapsulate data access logic
- **Serializer Pattern**: DRF serializers handle validation and transformation
- **Service Layer**: Email utilities and business logic in separate modules

---

## 4. Django Applications

### 4.1 Accounts App

Handles authentication, user management, and company (tenant) management.

#### Models

**Company**
- Multi-tenant organization entity
- Types: `buyer`, `supplier`, `partner`
- Tracks status, verification, GSTIN, PAN
- Stores billing/shipping addresses as JSON

**User** (Custom User Model)
- Email-based authentication (no username)
- Roles: `requester`, `approver`, `program_owner`, `admin`, `supplier_admin`, `ops`
- Linked to Company or Supplier
- Supports multiple auth providers (local, Google, Microsoft, SAML)

#### User Roles

| Role | Permissions |
|------|-------------|
| `requester` | Browse products, create enquiries, view own orders |
| `approver` | Approve orders within company |
| `program_owner` | Manage gifting programs, set budgets |
| `admin` | Full company admin access, manage users |
| `supplier_admin` | Manage supplier catalogue, accept orders |
| `ops` | Platform operations, review suppliers, handle disputes |

#### Key Endpoints

- `POST /api/v1/auth/register/` - Company + Admin registration
- `POST /api/v1/auth/login/` - User login
- `GET /api/v1/auth/me/` - Current user profile
- `GET /api/v1/companies/{id}/users/` - List company users
- `POST /api/v1/companies/{id}/users/invite/` - Invite user

---

### 4.2 Catalogue App

Manages the product catalogue including categories, products, images, and pricing.

#### Models

**Category**
- Product categories with slug, description, image
- Hierarchical structure support

**Product**
- Main product entity with SKU, title, description
- Pricing: Simple price or tiered pricing based on quantity
- MOQ (Minimum Order Quantity), lead times
- Sample availability and inventory tracking
- Status: `draft`, `published`, `archived`
- Dimensions, weight, tags for search

**ProductImage**
- Multiple images per product
- Types: `front`, `angle`, `packaging`, `detail`, `lifestyle`
- Primary image flag, sort order
- Auto-extracts dimensions and file size

**ReturnPolicy**
- Reusable return/replacement policies
- Return window, refund/replacement availability

#### Product Status Flow

```
draft → published → archived
```

#### Key Endpoints

- `GET /api/v1/products` - List products (with filters)
- `GET /api/v1/product/{slug}` - Product details
- `POST /api/v1/products/{slug}/request-sample/` - Request sample
- `GET /api/v1/categories` - List categories

---

### 4.3 Enquiries App

Handles quote/enquiry requests from buyers.

#### Enquiry Flow

1. User browses product and clicks "Request for Quote"
2. User fills enquiry form (quantity, message, contact details)
3. Enquiry saved with auto-generated number (`ENQ-YYYY-XXXX`)
4. Email notification sent to operations team
5. Team contacts customer and provides quote
6. Status updated: `pending` → `contacted` → `quoted` → `converted`/`closed`

#### Enquiry Model

- Product snapshot (title, SKU, price at time of enquiry)
- Quantity, estimated total
- Contact details (pre-filled from user profile)
- Branding requirements, delivery location
- Status tracking with timestamps
- Link to converted order (if applicable)

#### Enquiry Statuses

| Status | Description |
|--------|-------------|
| `pending` | New enquiry awaiting response |
| `contacted` | Customer has been contacted |
| `quoted` | Quote has been sent |
| `converted` | Converted to an order |
| `closed` | Enquiry closed without conversion |

#### Key Endpoints

- `POST /api/v1/enquiries/` - Create enquiry
- `GET /api/v1/enquiries/list/` - List user's enquiries
- `GET /api/v1/enquiries/admin/` - List all enquiries (admin)
- `PATCH /api/v1/enquiries/admin/{id}/` - Update enquiry status

---

### 4.4 Orders App

Manages the checkout and order lifecycle.

#### Order Flow

1. User adds items to cart (frontend manages cart state)
2. User submits checkout with shipping/billing info
3. Order created with auto-generated number (`ORD-YYYY-XXXX`)
4. Email notification sent to operations team
5. Team confirms order with buyer
6. Order processed and fulfilled
7. Status updated throughout lifecycle

#### Models

**Order**
- Master order with company, user, contact details
- Shipping and billing addresses (JSON)
- Amounts: subtotal, tax, shipping, discount, total
- Status: `draft`, `submitted`, `confirmed`, `processing`, `completed`, `cancelled`
- Payment status: `pending`, `partial`, `paid`
- Customer notes and internal notes

**OrderLine**
- Individual line items with product snapshot
- Quantity, unit price, branding cost, packaging cost
- Branding details (JSON), packaging option
- Special instructions per line
- Line status tracking

#### Order Status Flow

```
draft → submitted → confirmed → processing → completed
           ↓
       cancelled
```

#### Key Endpoints

- `POST /api/v1/orders/checkout/` - Create order (checkout)
- `GET /api/v1/orders/` - List user's orders
- `GET /api/v1/orders/{id}/` - Order details
- `POST /api/v1/orders/{id}/cancel/` - Cancel order
- `GET /api/v1/orders/admin/` - List all orders (admin)
- `PATCH /api/v1/orders/{id}/update/` - Update order (admin)

---

### 4.5 Suppliers App

Manages supplier registration, onboarding, KYC verification, and performance tracking.

#### Supplier Model

- Business details: name, type, GSTIN, PAN, CIN
- Addresses: registered, warehouse locations (JSON)
- Contact information
- Capabilities: categories, branding methods, packaging
- Capacity: max monthly capacity, lead times
- Bank details: account number, IFSC, bank name
- KYC documents: GST certificate, PAN card, cancelled cheque, MSME certificate
- Verification flags: GSTIN, PAN, bank, KYC verified
- Performance: supplier score (0-100), risk rating
- Onboarding status tracking

#### Supplier Business Types

| Type | Description |
|------|-------------|
| `manufacturer` | Direct manufacturers |
| `distributor` | Product distributors |
| `aggregator` | Multi-brand aggregators |

#### Onboarding Status Flow

```
registration_completed → kyc_submitted → kyc_verified → 
catalogue_submitted → catalogue_qc_done → bank_verified → 
contract_signed → onboarding_approved → live
```

Can be suspended or terminated at any stage.

#### Key Endpoints

- `POST /api/v1/suppliers/register/` - Supplier registration
- `GET /api/v1/suppliers/me/` - Current supplier profile
- `PATCH /api/v1/suppliers/me/kyc/` - Upload KYC documents
- `PATCH /api/v1/suppliers/me/bank/` - Update bank details
- `GET /api/v1/suppliers/` - List suppliers (admin)
- `POST /api/v1/suppliers/{id}/verify/` - Verify supplier (admin)
- `PATCH /api/v1/suppliers/{id}/status/` - Update status (admin)

---

## 5. API Endpoints Reference

Base URL: `/api/v1/`

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/register/` | Company + Admin registration | No |
| POST | `/auth/login/` | User login | No |
| POST | `/auth/logout/` | User logout | Yes |
| POST | `/auth/password/change/` | Change password | Yes |
| POST | `/auth/password/reset/` | Request password reset | No |
| GET | `/auth/me/` | Get current user profile | Yes |
| PATCH | `/auth/me/` | Update profile | Yes |
| GET | `/auth/company/` | Get current user's company | Yes |

### Company & User Management

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/companies/{id}/` | Get company details | Yes |
| PATCH | `/companies/{id}/` | Update company | Yes (Admin) |
| GET | `/companies/{id}/users/` | List company users | Yes |
| POST | `/companies/{id}/users/invite/` | Invite user | Yes (Admin) |
| PATCH | `/users/{id}/role/` | Update user role | Yes (Admin) |
| DELETE | `/users/{id}/` | Deactivate user | Yes (Admin) |
| POST | `/users/{id}/reactivate/` | Reactivate user | Yes (Admin) |

### Catalogue Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/products` | List products | No |
| GET | `/product/{slug}` | Get product details | No |
| POST | `/products/{slug}/request-sample/` | Request sample | Yes |
| GET | `/categories` | List categories | No |
| GET | `/category/{slug}` | Get category details | No |

**Query Parameters for `/products`:**
- `status` - Filter by status (default: published)
- `search` - Search in title/description
- `page` - Page number
- `page_size` - Items per page (max 100)

### Enquiry Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/enquiries/` | Create enquiry | Yes |
| GET | `/enquiries/list/` | List user's enquiries | Yes |
| GET | `/enquiries/{id}/` | Get enquiry details | Yes |
| GET | `/enquiries/admin/` | List all enquiries | Yes (Admin/Ops) |
| PATCH | `/enquiries/admin/{id}/` | Update enquiry | Yes (Admin/Ops) |

### Order Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/orders/checkout/` | Create order | Yes |
| GET | `/orders/` | List user's orders | Yes |
| GET | `/orders/{id}/` | Get order details | Yes |
| POST | `/orders/{id}/cancel/` | Cancel order | Yes |
| GET | `/orders/admin/` | List all orders | Yes (Admin/Ops) |
| GET | `/orders/admin/stats/` | Order statistics | Yes (Admin/Ops) |
| PATCH | `/orders/{id}/update/` | Update order | Yes (Admin/Ops) |

### Supplier Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/suppliers/register/` | Supplier registration | No |
| GET | `/suppliers/me/` | Get supplier profile | Yes (Supplier) |
| PATCH | `/suppliers/me/` | Update profile | Yes (Supplier) |
| PATCH | `/suppliers/me/kyc/` | Upload KYC documents | Yes (Supplier) |
| PATCH | `/suppliers/me/bank/` | Update bank details | Yes (Supplier) |
| PATCH | `/suppliers/me/capabilities/` | Update capabilities | Yes (Supplier) |
| GET | `/suppliers/` | List suppliers | Yes (Admin/Ops) |
| GET | `/suppliers/{id}/` | Get supplier details | Yes |
| POST | `/suppliers/{id}/verify/` | Verify supplier | Yes (Admin/Ops) |
| PATCH | `/suppliers/{id}/status/` | Update status | Yes (Admin/Ops) |
| PATCH | `/suppliers/{id}/score/` | Update score | Yes (Admin/Ops) |
| PATCH | `/suppliers/{id}/reviewer/` | Assign reviewer | Yes (Admin/Ops) |

---

## 6. Database Models

### Entity Relationships

```
Company ──┬── Users (1:N)
          ├── Orders (1:N)
          └── Enquiries (1:N)

Supplier ──┬── Users (1:N)
           └── Products (1:N)

Product ──┬── ProductImages (1:N)
          ├── Category (N:1)
          ├── ReturnPolicy (N:1)
          ├── OrderLines (1:N)
          └── Enquiries (1:N)

Order ──┬── OrderLines (1:N)
        ├── Company (N:1)
        └── User (N:1)

Enquiry ──┬── Product (N:1)
          ├── Company (N:1)
          ├── User (N:1)
          └── Order (1:1, when converted)
```

### Key Model Fields

#### Company
- `id` (UUID), `name`, `company_type`, `gstin`, `pan`
- `billing_address` (JSON), `shipping_address` (JSON)
- `status`, `is_verified`, `industry`, `employee_count`

#### User
- `id` (UUID), `email` (unique), `full_name`, `phone`
- `company` (FK), `supplier` (FK), `role`, `scopes` (JSON)
- `auth_provider`, `two_factors_enabled`, `is_email_verified`

#### Product
- `id` (UUID), `sku` (unique), `title`, `slug` (unique)
- `description`, `tags` (JSON), `category` (FK), `supplier` (FK)
- `moq`, `lead_time_days`, `price`, `price_tiers` (JSON)
- `sample_available`, `samples_available`, `max_samples_per_request`
- `status`, `is_active`, `inventory_qty`

#### Order
- `id` (UUID), `order_number` (unique, auto-generated)
- `company` (FK), `user` (FK), `contact_name`, `contact_email`
- `shipping_address` (JSON), `billing_address` (JSON)
- `subtotal`, `tax_amount`, `shipping_amount`, `discount_amount`, `total_amount`
- `status`, `payment_status`, `customer_notes`, `internal_notes`

#### OrderLine
- `id` (UUID), `order` (FK), `product` (FK)
- `product_title`, `product_sku`, `quantity`
- `unit_price`, `branding_cost`, `packaging_cost`, `line_total`
- `branding_details` (JSON), `packaging_option`, `special_instructions`

#### Enquiry
- `id` (UUID), `enquiry_number` (unique, auto-generated)
- `product` (FK), `product_title`, `product_sku`, `quantity`
- `unit_price`, `estimated_total`
- `user` (FK), `company` (FK), `contact_name`, `contact_email`
- `message`, `branding_required`, `branding_details`
- `status`, `internal_notes`, `converted_order` (FK)

#### Supplier
- `id` (UUID), `business_name`, `slug` (unique), `business_type`
- `gstin` (unique), `pan`, `cin`, `msme_number`
- `registered_address` (JSON), `warehouse_addresses` (JSON)
- `category_expertise` (JSON), `branding_methods` (JSON)
- `bank_account_number`, `bank_ifsc`, `bank_name`
- `gst_certificate` (file), `pan_card` (file), `cancelled_cheque` (file)
- `gstin_verified`, `pan_verified`, `bank_verified`, `kyc_verified`
- `onboarding_status`, `supplier_score`, `risk_rating`

---

## 7. Authentication & Authorization

### Authentication Methods

1. **Token Authentication** (DRF TokenAuthentication)
   - Login returns auth token
   - Include in header: `Authorization: Token <token>`
   - Token persists until logout

2. **Session Authentication** (for browsable API)
   - Cookie-based session
   - Used in Django admin and browsable API

### Authorization Levels

**Public Endpoints** (No auth required)
- Product listing and details
- Category listing
- User registration
- Supplier registration

**Authenticated Endpoints** (Any logged-in user)
- User profile
- Create enquiry
- Request sample
- Checkout/create order
- View own orders

**Company Admin Endpoints**
- Manage company users
- Invite users
- Update company details

**Supplier Admin Endpoints**
- Manage supplier profile
- Upload KYC documents
- Update bank details
- Manage product catalogue

**Operations/Admin Endpoints**
- List all orders/enquiries
- Update order status
- Verify suppliers
- Assign reviewers
- View statistics

### Permission Classes

- `AllowAny` - No authentication required
- `IsAuthenticated` - User must be logged in
- `IsOpsOrAdmin` - User role must be `ops` or `admin`
- Custom checks in views for company admin, supplier admin

---

## 8. Installation & Setup

### Prerequisites

- Python 3.10 or higher
- PostgreSQL 14 or higher
- pip (Python package manager)
- Virtual environment tool (venv)

### Installation Steps

1. **Clone the repository**
```bash
git clone <repository-url>
cd product-ecatalogue-backend
```

2. **Create virtual environment**
```bash
# Windows
python -m venv backend_venv
backend_venv\Scripts\activate

# Linux/Mac
python3 -m venv backend_venv
source backend_venv/bin/activate
```

3. **Install dependencies**
```bash
pip install -r requirements.txt
```

4. **Configure environment variables**
```bash
# Copy example env file
cp project/.env.example project/.env

# Edit project/.env with your settings
```

5. **Create PostgreSQL database**
```sql
CREATE DATABASE ecatalogue_db;
CREATE USER ecatalogue_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE ecatalogue_db TO ecatalogue_user;
```

6. **Run migrations**
```bash
python manage.py migrate
```

7. **Create superuser**
```bash
python manage.py createsuperuser
```

8. **Collect static files** (for production)
```bash
python manage.py collectstatic
```

9. **Run development server**
```bash
python manage.py runserver
```

Access the API at: `http://localhost:8000/api/v1/`  
Access admin panel at: `http://localhost:8000/admin/`

---

## 9. Environment Configuration

Configuration is managed via `python-decouple`. Create a `.env` file in the `project/` directory.

### Required Environment Variables

```env
# Django Settings
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database
POSTGRES_DB=ecatalogue_db
POSTGRES_USER=ecatalogue_user
POSTGRES_PASSWORD=your_password
POSTGRES_HOST=localhost
POSTGRES_PORT=5432

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173

# Email Configuration
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
DEFAULT_FROM_EMAIL=noreply@yourdomain.com

# Notification Recipients
ORDER_NOTIFICATION_EMAILS=orders@yourdomain.com
ENQUIRY_NOTIFICATION_EMAILS=sales@yourdomain.com
```

### Production Settings

For production deployment:

1. Set `DEBUG=False`
2. Use strong `SECRET_KEY`
3. Configure proper `ALLOWED_HOSTS`
4. Use production database credentials
5. Configure SMTP email backend
6. Set up HTTPS
7. Configure static/media file serving (S3, CDN)
8. Use Gunicorn as WSGI server
9. Set up reverse proxy (Nginx)
10. Configure logging

---

## 10. Email Notifications

### Order Notifications

**Trigger:** Order created (checkout)  
**Recipients:** Operations team (configured in settings)  
**Content:**
- Order number and details
- Customer information
- Product line items with quantities
- Branding requirements
- Shipping address
- Total amount

**Function:** `utils.emails.send_order_notification(order)`

### Enquiry Notifications

**Trigger:** Enquiry created  
**Recipients:** Sales team (configured in settings)  
**Content:**
- Enquiry number
- Product details and quantity
- Customer contact information
- Branding requirements
- Delivery requirements
- Estimated total

**Function:** Sent directly in `enquiries.views.EnquiryCreateView`

### Order Status Updates

**Trigger:** Order status changed  
**Recipients:** Customer (order contact email)  
**Content:**
- Order number
- New status
- Status-specific message

**Function:** `utils.emails.send_order_status_update(order, old_status, new_status)`

### Email Configuration

Emails are sent using Django's email framework. Configure in `settings.py`:

```python
# Development: Console backend (prints to terminal)
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'

# Production: SMTP backend
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = 'smtp.gmail.com'
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = 'your-email@gmail.com'
EMAIL_HOST_PASSWORD = 'your-app-password'
DEFAULT_FROM_EMAIL = 'noreply@yourdomain.com'
```

---

## Appendix

### Common Management Commands

```bash
# Create migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Run development server
python manage.py runserver

# Run tests
python manage.py test

# Collect static files
python manage.py collectstatic

# Shell access
python manage.py shell

# Database shell
python manage.py dbshell
```

### API Testing

Use tools like:
- **Postman** - API testing and documentation
- **cURL** - Command-line HTTP requests
- **HTTPie** - User-friendly HTTP client
- **DRF Browsable API** - Built-in web interface

Example cURL request:
```bash
# Login
curl -X POST http://localhost:8000/api/v1/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# List products (with token)
curl -X GET http://localhost:8000/api/v1/products \
  -H "Authorization: Token <your-token>"
```

---

**End of Documentation**
