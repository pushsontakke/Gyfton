"""
Enquiries URLs
==============

URL patterns for enquiry/quote request endpoints.
"""

from django.urls import path
from . import views

app_name = 'enquiries'

urlpatterns = [
    # User endpoints
    path('', views.EnquiryCreateView.as_view(), name='create'),
    path('list/', views.EnquiryListView.as_view(), name='list'),
    path('<uuid:pk>/', views.EnquiryDetailView.as_view(), name='detail'),
    
    # Admin endpoints
    path('admin/', views.EnquiryAdminListView.as_view(), name='admin-list'),
    path('admin/<uuid:pk>/', views.EnquiryAdminUpdateView.as_view(), name='admin-update'),
]