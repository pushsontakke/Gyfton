"""
Script to generate Word documentation for the Product E-Catalogue Backend project.
"""

from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.table import WD_TABLE_ALIGNMENT

def add_heading_with_style(doc, text, level=1):
    """Add a heading with custom styling."""
    heading = doc.add_heading(text, level=level)
    return heading

def add_table(doc, headers, rows):
    """Add a formatted table to the document."""
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = 'Table Grid'
    
    # Add header row
    header_cells = table.rows[0].cells
    for i, header in enumerate(headers):
        header_cells[i].text = header
        # Make header bold
        for paragraph in header_cells[i].paragraphs:
            for run in paragraph.runs:
                run.bold = True
    
    # Add data rows
    for row in rows:
        row_cells = table.add_row().cells
        for i, cell_text in enumerate(row):
            row_cells[i].text = str(cell_text)
    
    return table

def create_documentation():
    doc = Document()
    
    # ==================== TITLE PAGE ====================
    title = doc.add_heading('Product E-Catalogue Backend', 0)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    
    subtitle = doc.add_paragraph('API Documentation & Technical Reference')
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    
    doc.add_paragraph()
    doc.add_paragraph('Version: 1.0')
    doc.add_paragraph('Last Updated: January 2026')
    doc.add_paragraph('Technology Stack: Django 5.2.8 + Django REST Framework')
    
    doc.add_page_break()
    
    # ==================== TABLE OF CONTENTS ====================
    add_heading_with_style(doc, 'Table of Contents', 1)
    toc_items = [
        '1. Project Overview',
        '2. Technology Stack',
        '3. Project Structure',
        '4. Django Applications',
        '   4.1 Accounts App',
        '   4.2 Catalogue App',
        '   4.3 Enquiries App',
        '   4.4 Orders App',
        '   4.5 Suppliers App',
        '5. API Endpoints Reference',
        '6. Database Models',
        '7. Installation & Setup',
        '8. Environment Configuration',
    ]
    for item in toc_items:
        doc.add_paragraph(item)
    
    doc.add_page_break()
    
    # ==================== 1. PROJECT OVERVIEW ====================
    add_heading_with_style(doc, '1. Project Overview', 1)
    doc.add_paragraph(
        'The Product E-Catalogue Backend is a Django-based REST API that powers a B2B '
        'product catalogue and ordering platform. It enables companies (buyers) to browse '
        'products from various suppliers, request quotes, and place orders.'
    )
    
    add_heading_with_style(doc, 'Key Features', 2)
    features = [
        'Multi-tenant company management with role-based access control',
        'Product catalogue with categories, pricing tiers, and media support',
        'Quote/Enquiry request workflow with email notifications',
        'Order management with status tracking and admin controls',
        'Supplier onboarding with KYC verification and document management',
        'Authentication with local and SSO provider support',
    ]
    for feature in features:
        doc.add_paragraph(feature, style='List Bullet')
    
    # ==================== 2. TECHNOLOGY STACK ====================
    add_heading_with_style(doc, '2. Technology Stack', 1)
    
    add_table(doc, ['Component', 'Technology', 'Version'], [
        ['Framework', 'Django', '5.2.8'],
        ['REST API', 'Django REST Framework', '3.16.1'],
        ['Database', 'PostgreSQL (psycopg)', '3.2.13'],
        ['Image Processing', 'Pillow', '12.0.0'],
        ['CORS', 'django-cors-headers', '4.9.0'],
        ['Config', 'python-decouple', '3.8'],
        ['WSGI Server', 'Gunicorn', '23.0.0'],
    ])
    
    # ==================== 3. PROJECT STRUCTURE ====================
    doc.add_page_break()
    add_heading_with_style(doc, '3. Project Structure', 1)
    
    structure = """
product-ecatalogue-backend/
├── accounts/           # User & Company management
├── catalogue/          # Products & Categories
├── enquiries/          # Quote requests
├── orders/             # Order processing
├── suppliers/          # Supplier onboarding & management
├── project/            # Django project settings
├── utils/              # Shared utilities (email)
├── media/              # Uploaded files
├── manage.py           # Django management script
└── requirements.txt    # Python dependencies
"""
    doc.add_paragraph(structure, style='No Spacing')
    
    # ==================== 4. DJANGO APPLICATIONS ====================
    doc.add_page_break()
    add_heading_with_style(doc, '4. Django Applications', 1)
    
    # 4.1 ACCOUNTS APP
    add_heading_with_style(doc, '4.1 Accounts App', 2)
    doc.add_paragraph(
        'Handles authentication, user management, and company (tenant) management. '
        'Uses a custom User model with email as the primary identifier.'
    )
    
    add_heading_with_style(doc, 'Models', 3)
    add_table(doc, ['Model', 'Description'], [
        ['Company', 'Multi-tenant organization entity. Types: Buyer, Supplier, Partner. Tracks status, verification, and business details (GSTIN, PAN).'],
        ['User', 'Custom user model with email authentication. Roles: Requester, Approver, Program Owner, Admin, Supplier Admin, Operations.'],
    ])
    
    doc.add_paragraph()
    add_heading_with_style(doc, 'Company Types', 3)
    add_table(doc, ['Type', 'Description'], [
        ['buyer', 'Companies that browse catalogue and place orders'],
        ['supplier', 'Product providers who manage inventory'],
        ['partner', 'Partner organizations'],
    ])
    
    doc.add_paragraph()
    add_heading_with_style(doc, 'User Roles', 3)
    add_table(doc, ['Role', 'Permissions'], [
        ['requester', 'Can browse products and create enquiries'],
        ['approver', 'Can approve orders within company'],
        ['program_owner', 'Program management permissions'],
        ['admin', 'Full company admin access'],
        ['supplier_admin', 'Supplier catalogue management'],
        ['ops', 'Operations/internal team'],
    ])
    
    # 4.2 CATALOGUE APP
    doc.add_page_break()
    add_heading_with_style(doc, '4.2 Catalogue App', 2)
    doc.add_paragraph(
        'Manages the product catalogue including categories, products, images, and pricing tiers.'
    )
    
    add_heading_with_style(doc, 'Models', 3)
    add_table(doc, ['Model', 'Description'], [
        ['Category', 'Product categories with slug, description, and image'],
        ['Product', 'Main product entity with SKU, pricing, MOQ, lead times, sample availability'],
        ['ProductImage', 'Product images with type (front, angle, packaging, detail, lifestyle)'],
        ['ReturnPolicy', 'Reusable return/replacement policies'],
    ])
    
    doc.add_paragraph()
    add_heading_with_style(doc, 'Product Status', 3)
    add_table(doc, ['Status', 'Description'], [
        ['draft', 'Product is being created/edited'],
        ['published', 'Product is visible in catalogue'],
        ['archived', 'Product is no longer available'],
    ])
    
    # 4.3 ENQUIRIES APP
    add_heading_with_style(doc, '4.3 Enquiries App', 2)
    doc.add_paragraph(
        'Handles quote/enquiry requests. Users can request pricing for products with '
        'specific quantities and requirements.'
    )
    
    add_heading_with_style(doc, 'Enquiry Flow', 3)
    flow_steps = [
        'User browses product and clicks "Request for Quote"',
        'User fills enquiry form (quantity, message, contact details)',
        'Enquiry saved to database with auto-generated number (ENQ-YYYY-XXXX)',
        'Email notification sent to internal operations team',
        'Team contacts customer and provides quote',
        'Enquiry status updated: Pending → Contacted → Quoted → Converted/Closed',
    ]
    for i, step in enumerate(flow_steps, 1):
        doc.add_paragraph(f'{i}. {step}')
    
    add_heading_with_style(doc, 'Enquiry Statuses', 3)
    add_table(doc, ['Status', 'Description'], [
        ['pending', 'New enquiry awaiting response'],
        ['contacted', 'Customer has been contacted'],
        ['quoted', 'Quote has been sent'],
        ['converted', 'Converted to an order'],
        ['closed', 'Enquiry closed without conversion'],
    ])
    
    # 4.4 ORDERS APP
    doc.add_page_break()
    add_heading_with_style(doc, '4.4 Orders App', 2)
    doc.add_paragraph(
        'Manages the checkout and order lifecycle. Frontend maintains cart state locally; '
        'orders are created on checkout.'
    )
    
    add_heading_with_style(doc, 'Models', 3)
    add_table(doc, ['Model', 'Description'], [
        ['Order', 'Master order with company, shipping address, totals, status tracking'],
        ['OrderLine', 'Individual line items with product snapshot, quantity, pricing, branding options'],
    ])
    
    add_heading_with_style(doc, 'Order Status Flow', 3)
    add_table(doc, ['Status', 'Description'], [
        ['draft', 'Order is being created'],
        ['submitted', 'Order submitted by buyer'],
        ['confirmed', 'Order confirmed by operations'],
        ['processing', 'Order is being processed/fulfilled'],
        ['completed', 'Order delivered/completed'],
        ['cancelled', 'Order was cancelled'],
    ])
    
    add_heading_with_style(doc, 'Payment Statuses', 3)
    add_table(doc, ['Status', 'Description'], [
        ['pending', 'Payment not yet received'],
        ['partial', 'Partially paid'],
        ['paid', 'Fully paid'],
    ])
    
    # 4.5 SUPPLIERS APP
    add_heading_with_style(doc, '4.5 Suppliers App', 2)
    doc.add_paragraph(
        'Manages supplier registration, onboarding, KYC verification, and ongoing supplier relationships.'
    )
    
    add_heading_with_style(doc, 'Supplier Business Types', 3)
    add_table(doc, ['Type', 'Description'], [
        ['manufacturer', 'Direct manufacturers'],
        ['distributor', 'Product distributors'],
        ['aggregator', 'Multi-brand aggregators'],
    ])
    
    add_heading_with_style(doc, 'Onboarding Status Flow', 3)
    add_table(doc, ['Status', 'Description'], [
        ['registration_completed', 'Initial registration done'],
        ['kyc_submitted', 'KYC documents uploaded'],
        ['kyc_verified', 'KYC documents verified'],
        ['catalogue_uploaded', 'Product catalogue submitted'],
        ['sample_approved', 'Product samples approved'],
        ['contract_signed', 'Contract signed'],
        ['onboarding_approved', 'Full onboarding approved'],
        ['live', 'Supplier is live and active'],
        ['suspended', 'Temporarily suspended'],
        ['terminated', 'Permanently terminated'],
    ])
    
    # ==================== 5. API ENDPOINTS ====================
    doc.add_page_break()
    add_heading_with_style(doc, '5. API Endpoints Reference', 1)
    doc.add_paragraph('Base URL: /api/v1/')
    
    # Authentication Endpoints
    add_heading_with_style(doc, '5.1 Authentication Endpoints', 2)
    add_table(doc, ['Method', 'Endpoint', 'Description'], [
        ['POST', '/auth/register/', 'Company + Admin user registration'],
        ['POST', '/auth/login/', 'User login'],
        ['POST', '/auth/logout/', 'User logout'],
        ['POST', '/auth/password/change/', 'Change password'],
        ['POST', '/auth/password/reset/', 'Request password reset'],
        ['GET', '/auth/me/', 'Get current user profile'],
        ['GET', '/auth/company/', 'Get current user\'s company'],
    ])
    
    # Company & User Management
    doc.add_paragraph()
    add_heading_with_style(doc, '5.2 Company & User Management', 2)
    add_table(doc, ['Method', 'Endpoint', 'Description'], [
        ['GET', '/companies/{id}/', 'Get company details'],
        ['GET', '/companies/{id}/users/', 'List company users'],
        ['POST', '/companies/{id}/users/invite/', 'Invite user to company'],
        ['PATCH', '/users/{id}/role/', 'Update user role'],
        ['DELETE', '/users/{id}/', 'Deactivate user'],
        ['POST', '/users/{id}/reactivate/', 'Reactivate user'],
    ])
    
    # Catalogue Endpoints
    doc.add_paragraph()
    add_heading_with_style(doc, '5.3 Catalogue Endpoints', 2)
    add_table(doc, ['Method', 'Endpoint', 'Description'], [
        ['GET', '/products', 'List products with filtering'],
        ['GET', '/product/{slug}', 'Get product details'],
        ['POST', '/products/{slug}/request-sample/', 'Request product sample'],
        ['GET', '/categories', 'List all categories'],
        ['GET', '/category/{slug}', 'Get category details'],
    ])
    
    # Enquiry Endpoints
    doc.add_paragraph()
    add_heading_with_style(doc, '5.4 Enquiry Endpoints', 2)
    add_table(doc, ['Method', 'Endpoint', 'Description'], [
        ['POST', '/', 'Create new enquiry'],
        ['GET', '/list/', 'List user\'s enquiries'],
        ['GET', '/{id}/', 'Get enquiry details'],
        ['GET', '/admin/', 'List all enquiries (admin)'],
        ['PATCH', '/admin/{id}/', 'Update enquiry (admin)'],
    ])
    
    # Order Endpoints
    doc.add_paragraph()
    add_heading_with_style(doc, '5.5 Order Endpoints', 2)
    add_table(doc, ['Method', 'Endpoint', 'Description'], [
        ['POST', '/orders/checkout/', 'Create order (checkout)'],
        ['GET', '/orders/', 'List user\'s orders'],
        ['GET', '/orders/{id}/', 'Get order details'],
        ['POST', '/orders/{id}/cancel/', 'Cancel order'],
        ['GET', '/orders/admin/', 'List all orders (admin)'],
        ['GET', '/orders/admin/stats/', 'Get order statistics'],
        ['PATCH', '/orders/{id}/update/', 'Update order (admin)'],
    ])
    
    # Supplier Endpoints
    doc.add_paragraph()
    add_heading_with_style(doc, '5.6 Supplier Endpoints', 2)
    add_table(doc, ['Method', 'Endpoint', 'Description'], [
        ['POST', '/suppliers/register/', 'Supplier registration'],
        ['GET', '/suppliers/me/', 'Get current supplier profile'],
        ['PATCH', '/suppliers/me/kyc/', 'Upload KYC documents'],
        ['PATCH', '/suppliers/me/bank/', 'Update bank details'],
        ['PATCH', '/suppliers/me/capabilities/', 'Update capabilities'],
        ['GET', '/suppliers/', 'List suppliers (admin)'],
        ['GET', '/suppliers/{id}/', 'Get supplier details'],
        ['POST', '/suppliers/{id}/verify/', 'Verify supplier (admin)'],
        ['PATCH', '/suppliers/{id}/status/', 'Update supplier status'],
        ['PATCH', '/suppliers/{id}/score/', 'Update supplier score'],
        ['POST', '/suppliers/{id}/reviewer/', 'Assign reviewer'],
    ])
    
    # ==================== 6. DATABASE MODELS ====================
    doc.add_page_break()
    add_heading_with_style(doc, '6. Database Models Summary', 1)
    
    add_heading_with_style(doc, 'Entity Relationship Overview', 2)
    relationships = [
        'Company → Users (one-to-many)',
        'Company → Orders (one-to-many)',
        'Company → Enquiries (one-to-many)',
        'Supplier → Products (one-to-many)',
        'Product → ProductImages (one-to-many)',
        'Product → Category (many-to-one)',
        'Product → ReturnPolicy (many-to-one)',
        'Order → OrderLines (one-to-many)',
        'OrderLine → Product (many-to-one)',
        'Enquiry → Product (many-to-one)',
        'Enquiry → Order (one-to-one, when converted)',
    ]
    for rel in relationships:
        doc.add_paragraph(rel, style='List Bullet')
    
    # ==================== 7. INSTALLATION ====================
    doc.add_page_break()
    add_heading_with_style(doc, '7. Installation & Setup', 1)
    
    add_heading_with_style(doc, 'Prerequisites', 2)
    prereqs = [
        'Python 3.10 or higher',
        'PostgreSQL 14 or higher',
        'pip (Python package manager)',
    ]
    for prereq in prereqs:
        doc.add_paragraph(prereq, style='List Bullet')
    
    add_heading_with_style(doc, 'Installation Steps', 2)
    steps = """
1. Clone the repository:
   git clone <repository-url>
   cd product-ecatalogue-backend

2. Create virtual environment:
   python -m venv backend_venv
   backend_venv\\Scripts\\activate  (Windows)
   source backend_venv/bin/activate  (Linux/Mac)

3. Install dependencies:
   pip install -r requirements.txt

4. Configure environment variables:
   Copy project/.env.example to project/.env
   Update database credentials and other settings

5. Run migrations:
   python manage.py migrate

6. Create superuser:
   python manage.py createsuperuser

7. Run development server:
   python manage.py runserver
"""
    doc.add_paragraph(steps, style='No Spacing')
    
    # ==================== 8. ENVIRONMENT CONFIGURATION ====================
    add_heading_with_style(doc, '8. Environment Configuration', 1)
    doc.add_paragraph('Configuration is managed via python-decouple. Create a .env file in the project/ directory.')
    
    add_table(doc, ['Variable', 'Description', 'Example'], [
        ['DEBUG', 'Enable debug mode', 'True/False'],
        ['SECRET_KEY', 'Django secret key', 'your-secret-key'],
        ['DATABASE_NAME', 'PostgreSQL database name', 'ecatalogue_db'],
        ['DATABASE_USER', 'Database username', 'postgres'],
        ['DATABASE_PASSWORD', 'Database password', 'your-password'],
        ['DATABASE_HOST', 'Database host', 'localhost'],
        ['DATABASE_PORT', 'Database port', '5432'],
        ['ALLOWED_HOSTS', 'Allowed host domains', 'localhost,127.0.0.1'],
        ['CORS_ALLOWED_ORIGINS', 'CORS allowed origins', 'http://localhost:3000'],
    ])
    
    # Save document
    doc.save('d:/Hushbox/product-catalogue/product-ecatalogue-backend/PROJECT_DOCUMENTATION.docx')
    print("Documentation generated successfully: PROJECT_DOCUMENTATION.docx")

if __name__ == '__main__':
    create_documentation()
