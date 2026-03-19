# Product E-Catalogue Backend

A Django REST Framework-based B2B product catalogue and ordering platform that enables companies to browse products from suppliers, request quotes, and place orders.

## Overview

This backend API powers a multi-tenant B2B e-commerce platform with the following capabilities:

- **Multi-tenant Company Management**: Role-based access control for buyers and suppliers
- **Product Catalogue**: Browse products with categories, pricing tiers, and sample requests
- **Quote/Enquiry System**: Request for quote workflow with email notifications
- **Order Management**: Complete checkout flow with status tracking
- **Supplier Onboarding**: KYC verification and performance tracking
- **Authentication**: Email-based auth with support for SSO providers

## Technology Stack

- **Framework**: Django 5.2.8
- **API**: Django REST Framework 3.16.1
- **Database**: PostgreSQL 14+
- **Image Processing**: Pillow 12.0.0
- **Configuration**: python-decouple 3.8
- **WSGI Server**: Gunicorn 23.0.0

## Quick Start

### Prerequisites

- Python 3.10+
- PostgreSQL 14+
- pip

### Installation

1. **Clone the repository**
```bash
git clone https://code.hushboxgifting.com/hushbox/product-catalogue-backend.git
cd product-catalogue-backend
```

2. **Create and activate virtual environment**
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

4. **Configure environment**
```bash
# Create .env file in project/ directory
cp project/.env.example project/.env
# Edit project/.env with your database credentials and settings
```

5. **Setup database**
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

8. **Run development server**
```bash
python manage.py runserver
```

Access the API at: `http://localhost:8000/api/v1/`  
Admin panel: `http://localhost:8000/admin/`

## Project Structure

```
product-ecatalogue-backend/
├── accounts/           # User & Company management
├── catalogue/          # Products & Categories
├── enquiries/          # Quote requests
├── orders/             # Order processing
├── suppliers/          # Supplier onboarding
├── project/            # Django settings
├── utils/              # Shared utilities
├── media/              # Uploaded files
└── manage.py
```

## Key Features

### For Buyers
- Browse product catalogue with advanced filtering
- Request product samples
- Submit quote requests (enquiries)
- Place orders with customization options
- Track order status

### For Suppliers
- Register and complete KYC verification
- Upload and manage product catalogue
- Receive and process orders
- Track performance metrics

### For Operations Team
- Review and verify suppliers
- Process enquiries and orders
- Update order status
- View analytics and statistics

## API Endpoints

### Authentication
- `POST /api/v1/auth/register/` - Company registration
- `POST /api/v1/auth/login/` - User login
- `GET /api/v1/auth/me/` - Current user profile

### Catalogue
- `GET /api/v1/products` - List products
- `GET /api/v1/product/{slug}` - Product details
- `POST /api/v1/products/{slug}/request-sample/` - Request sample

### Enquiries
- `POST /api/v1/enquiries/` - Create enquiry
- `GET /api/v1/enquiries/list/` - List user's enquiries

### Orders
- `POST /api/v1/orders/checkout/` - Create order
- `GET /api/v1/orders/` - List user's orders
- `GET /api/v1/orders/{id}/` - Order details

### Suppliers
- `POST /api/v1/suppliers/register/` - Supplier registration
- `GET /api/v1/suppliers/me/` - Supplier profile
- `PATCH /api/v1/suppliers/me/kyc/` - Upload KYC documents

For complete API documentation, see [CODEBASE_DOCUMENTATION.md](CODEBASE_DOCUMENTATION.md)

## Environment Variables

Create a `.env` file in the `project/` directory:

```env
# Django
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database
POSTGRES_DB=ecatalogue_db
POSTGRES_USER=ecatalogue_user
POSTGRES_PASSWORD=your_password
POSTGRES_HOST=localhost
POSTGRES_PORT=5432

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000

# Email
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
DEFAULT_FROM_EMAIL=noreply@yourdomain.com
```

## Documentation

- **[Complete Codebase Documentation](CODEBASE_DOCUMENTATION.md)** - Comprehensive technical documentation
- **[API Reference](CODEBASE_DOCUMENTATION.md#5-api-endpoints-reference)** - All API endpoints with examples
- **[Database Models](CODEBASE_DOCUMENTATION.md#6-database-models)** - Entity relationships and schemas
- **[Installation Guide](CODEBASE_DOCUMENTATION.md#8-installation--setup)** - Detailed setup instructions

## User Roles

| Role | Description |
|------|-------------|
| `requester` | Browse products, create enquiries |
| `approver` | Approve orders within company |
| `program_owner` | Manage gifting programs |
| `admin` | Full company admin access |
| `supplier_admin` | Manage supplier catalogue |
| `ops` | Platform operations team |

## Development

### Running Tests
```bash
python manage.py test
```

### Creating Migrations
```bash
python manage.py makemigrations
python manage.py migrate
```

### Accessing Django Shell
```bash
python manage.py shell
```

## Production Deployment

1. Set `DEBUG=False` in environment
2. Configure production database
3. Set up HTTPS
4. Configure static/media file serving
5. Use Gunicorn as WSGI server
6. Set up reverse proxy (Nginx)
7. Configure logging and monitoring

## Support

For issues and questions:
- Create an issue in the repository
- Contact the development team

## License

Proprietary - All rights reserved

## Project Status

Active development - Version 1.0
