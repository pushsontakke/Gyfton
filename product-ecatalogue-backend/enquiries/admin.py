"""
Enquiries Admin
===============

Django admin configuration for Enquiry model.
"""

from django.contrib import admin
from .models import Enquiry


@admin.register(Enquiry)
class EnquiryAdmin(admin.ModelAdmin):
    list_display = [
        'enquiry_number',
        'product_title',
        'quantity',
        'contact_name',
        'company',
        'status',
        'created_at',
    ]
    list_filter = ['status', 'branding_required', 'created_at']
    search_fields = [
        'enquiry_number',
        'product_title',
        'product_sku',
        'contact_name',
        'contact_email',
        'company__name',
    ]
    readonly_fields = [
        'id',
        'enquiry_number',
        'product_title',
        'product_sku',
        'estimated_total',
        'created_at',
        'updated_at',
        'contacted_at',
        'quoted_at',
    ]
    fieldsets = (
        ('Enquiry Info', {
            'fields': ('id', 'enquiry_number', 'status')
        }),
        ('Product', {
            'fields': ('product', 'product_title', 'product_sku', 'quantity', 'unit_price', 'estimated_total')
        }),
        ('Customer', {
            'fields': ('user', 'company', 'contact_name', 'contact_email', 'contact_phone')
        }),
        ('Requirements', {
            'fields': ('message', 'branding_required', 'branding_details', 'required_by_date', 'delivery_location')
        }),
        ('Internal', {
            'fields': ('internal_notes', 'converted_order')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'contacted_at', 'quoted_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('product', 'company', 'user')