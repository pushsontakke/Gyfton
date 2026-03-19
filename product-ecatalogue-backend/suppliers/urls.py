"""
Supplier URL Configuration
==========================

URL patterns for supplier management.

Endpoints:
    /suppliers/register/              → Supplier registration
    /suppliers/me/                    → Current supplier profile
    /suppliers/me/kyc/                → Upload KYC documents
    /suppliers/me/bank/               → Update bank details
    /suppliers/me/capabilities/       → Update capabilities
    
    /suppliers/                       → List suppliers (ops)
    /suppliers/{id}/                  → Supplier detail
    /suppliers/{id}/verify/           → Verify supplier (ops)
    /suppliers/{id}/status/           → Update status (ops)
    /suppliers/{id}/score/            → Update score (ops)
    /suppliers/{id}/reviewer/         → Assign reviewer (ops)
"""

from django.urls import path
from .views import *

app_name = 'suppliers'

urlpatterns = [
    # REGISTRATION
    path('suppliers/register/', SupplierRegisterView.as_view(), name='register'),
    
    # PROFILE (for supplier users)
    path('suppliers/me/', SupplierMeView.as_view(), name='me'),
    path('suppliers/me/kyc/', SupplierKYCView.as_view(), name='me-kyc'),
    path('suppliers/me/bank/', SupplierBankView.as_view(), name='me-bank'),
    path('suppliers/me/capabilities/', SupplierCapabilitiesView.as_view(), name='me-capabilities'),
    
    # LIST/DETAIL
    path('suppliers/', SupplierListView.as_view(), name='list'),
    path('suppliers/<uuid:pk>/', SupplierDetailView.as_view(), name='detail'),
    
    # OPS/ADMIN
    path('suppliers/<uuid:pk>/verify/', SupplierVerifyView.as_view(), name='verify'),
    path('suppliers/<uuid:pk>/status/', SupplierStatusView.as_view(), name='status'),
    path('suppliers/<uuid:pk>/score/', SupplierScoreView.as_view(), name='score'),
    path('suppliers/<uuid:pk>/reviewer/', SupplierAssignReviewerView.as_view(), name='reviewer'),
]