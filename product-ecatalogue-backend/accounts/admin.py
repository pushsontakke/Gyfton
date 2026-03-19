from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import Company, User



@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display = [
        'name', 
        'company_type', 
        'status', 
        'is_verified', 
        'gstin', 
        'currency',
        'created_at'
    ]
    list_filter = ['company_type', 'status', 'is_verified', 'currency']
    search_fields = ['name', 'gstin', 'pan']
    readonly_fields = ['id', 'created_at', 'updated_at']

    fieldsets = (
        ('Basic Info', {
            'fields': ('id', 'name', 'company_type')
        }),
        ('Tax & Legal', {
            'fields': ('gstin', 'pan')
        }),
        ('Address', {
            'fields': ('billing_address', 'shipping_address', 'website'),
            'classes': ('collapse',)
        }),
        ('Settings', {
            'fields': ('timezone', 'currency')
        }),
        ('Status', {
            'fields': ('status', 'is_verified')
        }),
        ('Additional Info', {
            'fields': ('industry', 'employee_count'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = [
        'email',
        'full_name',
        'company',
        'role',
        'is_active',
        'is_email_verified',
        'auth_provider',
        'last_login'
    ]
    list_filter = [
        'role',
        'is_active',
        'is_email_verified',
        'auth_provider',
        'company__company_type',
        'two_factors_enabled'
    ]
    search_fields = ['email', 'full_name', 'phone', 'company__name']
    readonly_fields = ['id', 'last_login', 'last_login_ip', 'created_at', 'updated_at']
    raw_id_fields = ['company']

    fieldsets = (
        ('Identification', {
            'fields': ('id', 'email', 'password')
        }),
        ('Personal Info', {
            'fields': ('full_name', 'phone', 'profile_picture')
        }),
        ('Company', {
            'fields': ('company', 'designation', 'department')
        }),
        ('Role & Permissions', {
            'fields': ('role', 'scopes', 'is_staff', 'is_superuser', 'groups', 'user_permissions')
        }),
        ('Authentication', {
            'fields': ('auth_provider', 'two_factors_enabled')
        }),
        ('Status', {
            'fields': ('is_active', 'is_email_verified')
        }),
        ('Login Info', {
            'fields': ('last_login', 'last_login_ip'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': (
                'email',
                'full_name',
                'company',
                'role',
                'password1',
                'password2',
                'is_active',
                'is_email_verified'
            ),
        }),
    )
    
    ordering = ['email']
    filter_horizontal = ('groups', 'user_permissions')