"""
Orders URL Configuration
========================

URL patterns for order management.

Endpoints:
    /orders/checkout/          → Create order (checkout)
    /orders/                   → List user's orders
    /orders/{id}/              → Order detail
    /orders/{id}/cancel/       → Cancel order
    
    /orders/admin/             → List all orders (ops)
    /orders/admin/stats/       → Order statistics (ops)
    /orders/{id}/update/       → Update order (ops)
"""

from django.urls import path
from .views import *

app_name = 'orders'

urlpatterns = [
    # CHECKOUT
    path('orders/checkout/', CheckoutView.as_view(), name='checkout'),
    
    # ORDER HISTORY (for buyers)
    path('orders/', OrderListView.as_view(), name='list'),
    path('orders/<uuid:pk>/', OrderDetailView.as_view(), name='detail'),
    path('orders/<uuid:pk>/cancel/', OrderCancelView.as_view(), name='cancel'),
    
    # ADMIN/BACKEND
    path('orders/admin/', OrderAdminListView.as_view(), name='admin-list'),
    path('orders/admin/stats/', OrderStatsView.as_view(), name='admin-stats'),
    path('orders/<uuid:pk>/update/', OrderUpdateView.as_view(), name='update'),
]