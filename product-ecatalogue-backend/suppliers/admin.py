from django.contrib import admin
from .models import Supplier


@admin.register(Supplier)
class SupplierAdmin(admin.ModelAdmin):
    list_display = [
        'business_name',
        'business_type',
        'onboarding_status',
        'is_live',
        'is_active',
        'gstin',
        'supplier_score',
        'risk_rating',
        'created_at',
    ]
    list_filter = [
        'business_type',
        'onboarding_status',
        'is_live',
        'is_active',
        'risk_rating',
        'gstin_verified',
        'pan_verified',
        'bank_verified',
        'kyc_verified',
        'catalogue_qc_passed',
        'contract_signed',
    ]
    search_fields = [
        'business_name',
        'slug',
        'gstin',
        'pan',
        'contact_person_name',
        'contact_email',
        'contact_phone',
    ]
    readonly_fields = [
        'id',
        'created_at',
        'updated_at',
        'kyc_completion_percentage',
        'is_fully_verified',
        'can_receive_orders',
    ]
    prepopulated_fields = {'slug': ('business_name',)}
    
    fieldsets = (
        ('Identification', {
            'fields': ('id', 'business_name', 'slug', 'business_type')
        }),
        ('Tax & Legal', {
            'fields': ('gstin', 'pan', 'cin', 'msme_number')
        }),
        ('Primary Contact', {
            'fields': ('contact_person_name', 'contact_email', 'contact_phone')
        }),
        ('Addresses', {
            'fields': ('registered_address', 'warehouse_addresses'),
            'classes': ('collapse',)
        }),
        ('Capabilities', {
            'fields': (
                'category_expertise',
                'branding_methods',
                'packaging_capabilities',
                'max_monthly_capacity',
                'standard_lead_time_days',
                'logistics_capability',
            ),
            'classes': ('collapse',)
        }),
        ('Bank Details', {
            'fields': (
                'bank_account_name',
                'bank_account_number',
                'bank_ifsc',
                'bank_name',
                'bank_branch',
            ),
            'classes': ('collapse',)
        }),
        ('KYC Documents', {
            'fields': (
                'gst_certificate',
                'pan_card',
                'cancelled_cheque',
                'msme_certificate',
                'address_proof',
                'authorized_signatory_id',
                'kyc_completion_percentage',
            ),
            'classes': ('collapse',)
        }),
        ('Verification Status', {
            'fields': (
                'gstin_verified',
                'pan_verified',
                'bank_verified',
                'kyc_verified',
                'catalogue_qc_passed',
                'contract_signed',
                'is_fully_verified',
            )
        }),
        ('Onboarding', {
            'fields': (
                'onboarding_status',
                'onboarding_notes',
                'ops_reviewer_id',
            )
        }),
        ('Scoring', {
            'fields': ('supplier_score', 'risk_rating')
        }),
        ('Status', {
            'fields': ('is_active', 'is_live', 'can_receive_orders')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def kyc_completion_percentage(self, obj):
        return f"{obj.kyc_completion_percentage}%"
    kyc_completion_percentage.description = "KYC Completion"
    
    def is_fully_verified(self, obj):
        return obj.is_fully_verified
    is_fully_verified.boolean = True
    is_fully_verified.description = "Fully Verified"
    
    def can_receive_orders(self, obj):
        return obj.can_receive_orders
    can_receive_orders.boolean = True
    can_receive_orders.description = "Can Receive Orders"