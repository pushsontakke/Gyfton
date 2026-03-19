from django.contrib import admin
from .models import *
# Register your models here.


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1
    fields = ['image', 'image_type', 'is_primary', 'sort_order', 'alt_text']
    readonly_fields = ['width', 'height', 'file_size_bytes']


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'is_active', 'created_at']
    list_filter = ['is_active']
    search_fields = ['name', 'slug']
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):

    @admin.display(description='Sample Status')
    def sample_status(self, obj):
        if not obj.sample_available:
            # return "❌ Not Available"
            return "Not Available"
        return f"✓ {obj.samples_available} available"

    list_display = ['title', 'sku', 'category', 'status', 'moq', 'sample_status', 'is_active', 'created_at']
    list_filter = ['status', 'is_active', 'category', 'sample_available']
    search_fields = ['title', 'sku', 'description']
    prepopulated_fields = {'slug': ('title',)}
    readonly_fields = ['created_at', 'updated_at']
    inlines = [ProductImageInline]

    fieldsets = (
        ('Identification', {
            'fields': ('sku', 'supplier')
        }),
        ('Basic Info', {
            'fields': ('title', 'slug', 'description', 'tags')
        }),
        ('Classification', {
            'fields': ('category',)
        }),
        ('Ordering Constraints', {
            'fields': ('moq', 'lead_time_days')
        }),
        ('Physical Attributes', {
            'fields': ('weight_grams', ('length_mm', 'width_mm', 'height_mm'))
        }),
        # ('Material & Specs', {
        #     'fields': ('material_specs',),
        #     'classes': ('collapse',)
        # }),
        ('Pricing', {
            'fields': ('price_tiers','price'),
            # 'classes': ('collapse',)
        }),
        # ('Packaging & Branding', {
        #     'fields': ('packaging_options', 'branding_options'),
        #     'classes': ('collapse',)
        # }),
        ('Sample', {
            'fields': ('sample_available', 'sample_cost', 'samples_available', 'max_samples_per_request')
        }),
        ('Compliance', {
            # 'fields': ('certifications', 'return_policy'),
            'fields': ['return_policy'],
            'classes': ('collapse',)
        }),
        ('Inventory & Status', {
            'fields': ('inventory_qty', 'status', 'is_active')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    list_display = ['product', 'image_type', 'is_primary', 'sort_order', 'width', 'height']
    list_filter = ['image_type', 'is_primary']
    search_fields = ['product__title', 'alt_text']
    raw_id_fields = ['product']