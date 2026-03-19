from django.contrib import admin
from .models import Order, OrderLine


class OrderLineInline(admin.TabularInline):
    model = OrderLine
    extra = 0
    readonly_fields = ['id', 'line_total', 'created_at']
    fields = [
        'product',
        'product_title',
        'product_sku',
        'quantity',
        'unit_price',
        'branding_cost',
        'packaging_cost',
        'line_total',
        'status',
    ]


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = [
        'order_number',
        'company',
        'contact_name',
        'status',
        'payment_status',
        'total_amount',
        'currency',
        'created_at',
    ]
    list_filter = [
        'status',
        'payment_status',
        'currency',
        'created_at',
    ]
    search_fields = [
        'order_number',
        'company__name',
        'contact_name',
        'contact_email',
    ]
    readonly_fields = [
        'id',
        'order_number',
        'subtotal',
        'total_amount',
        'notification_sent_at',
        'created_at',
        'updated_at',
    ]
    raw_id_fields = ['company', 'user']
    inlines = [OrderLineInline]
    
    fieldsets = (
        ('Identification', {
            'fields': ('id', 'order_number')
        }),
        ('Buyer', {
            'fields': ('company', 'user', 'contact_name', 'contact_email', 'contact_phone')
        }),
        ('Addresses', {
            'fields': ('shipping_address', 'billing_address'),
            'classes': ('collapse',)
        }),
        ('Amounts', {
            'fields': ('subtotal', 'tax_amount', 'shipping_amount', 'discount_amount', 'total_amount', 'currency')
        }),
        ('Status', {
            'fields': ('status', 'payment_status')
        }),
        ('Notes', {
            'fields': ('customer_notes', 'internal_notes')
        }),
        ('Tracking', {
            'fields': ('notification_sent_at', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(OrderLine)
class OrderLineAdmin(admin.ModelAdmin):
    list_display = [
        'order',
        'product_title',
        'product_sku',
        'quantity',
        'unit_price',
        'line_total',
        'status',
    ]
    list_filter = ['status', 'created_at']
    search_fields = ['order__order_number', 'product_title', 'product_sku']
    readonly_fields = ['id', 'line_total', 'created_at', 'updated_at']
    raw_id_fields = ['order', 'product']