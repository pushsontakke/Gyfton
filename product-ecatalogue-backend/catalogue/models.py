import uuid
from django.db import models
from django.core.validators import MinLengthValidator, MinValueValidator
# from django.core.exceptions import ValidationError

# Create your models here.

class TimeStampedModel(models.Model):
    """ Abstract base model with created/updated timestamps. """
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class Category(TimeStampedModel):
    id            = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name          = models.CharField(max_length=100)
    slug          = models.SlugField(max_length=100, unique=True)
    description   = models.TextField(null=True, blank=True)
    image = models.ImageField(upload_to='categories/', null=True, blank=True, help_text="Category image/icon")
    is_active     = models.BooleanField(default=True)

    class Meta:
        db_table= 'catalogue_category'
        verbose_name_plural = 'categories'
        ordering = ['name']
        indexes = [
            models.Index(fields=['slug']),
            models.Index(fields=['is_active']),
        ]
    
    def __str__(self):
        return self.name
    

class ReturnPolicy(TimeStampedModel):
    """ Reusable return/ replacement policies. """
    id                    = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name                  = models.CharField(max_length=100)
    description           = models.TextField(null=True, blank=True)
    return_window_days    = models.PositiveIntegerField(help_text="Number of days within which returns are accepted")
    replacement_available = models.BooleanField(default=True)
    refund_available      = models.BooleanField(default=False)
    conditions            = models.TextField(null=True, blank=True, help_text="Conditions under which returns are accepted")

    class Meta:
        db_table = 'catalogue_return_policy'
        verbose_name_plural = 'return policies'
    
    def __str__(self):
        return self.name


class Product(TimeStampedModel):

    class Status (models.TextChoices):
        """
        Product lifecycle status.

        TextChoices provides:
        - Database value (e.g., 'draft')
        - Human-readable label (e.g., 'Draft')
        - Enum-like access: Product.Status.DRAFT
        """
        DRAFT = 'draft', 'Draft'
        # Initial state: Product being created/edited, not visible to buyers
        
        PUBLISHED = 'published', 'Published'
        # Active state: Visible to buyers, available for quotes

        ARCHIVED = 'archived', 'Archived'
        # End state: Hidden but preserved for historical orders/analytics
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    sku = models.CharField(max_length=100, unique=True, help_text="Unique product identifier / Supplier's SKU code")
    supplier = models.ForeignKey('suppliers.Supplier', on_delete=models.CASCADE, related_name='products', null=True, blank=True, help_text="Supplier who provides this product")
    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True)
    description = models.TextField(null=True, blank=True, help_text="product description (recommended: 80-150 words)")
    tags = models.JSONField(default=list, blank=True, help_text="List of searchable tags. Example: ['eco-friendly', 'premium', 'corporate']")
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='products', null=True, blank=True)
    moq = models.PositiveIntegerField(null=True, blank=True, validators=[MinValueValidator(1)], help_text="Minimum Order Quantity")
    lead_time_days = models.PositiveIntegerField(null=True, blank=True, help_text="Production/delivery lead time in working days")

    weight_grams = models.PositiveIntegerField(null=True, blank=True, help_text="Product weight in grams")
    length_mm = models.PositiveIntegerField(null=True, blank=True, help_text="Length in millimeters")
    width_mm = models.PositiveIntegerField(null=True, blank=True, help_text="Width in millimeters")
    height_mm = models.PositiveIntegerField(null=True, blank=True, help_text="Height in millimeters")

    # Samples per product
    sample_available = models.BooleanField(default=False)
    # Sample availability flag:
    # - BooleanField: Yes/No
    # - default=False: Conservative default (don't promise samples)
    # - Use case: "Request Sample" button visibility
    sample_cost = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True, help_text="Cost per sample unit (if not free)")
    samples_available = models.PositiveIntegerField(default=3, help_text="Number of samples available for requests. Decrements when samples are fulfilled.")
    # Sample inventory counter:
    # - PositiveIntegerField: Can't go negative
    # - default=3: Each product starts with 3 samples
    # - Decremented via API when sample request is fulfilled
    # - When 0: "Request Sample" button should be disabled
    # - Can be reset/restocked by admin
    max_samples_per_request = models.PositiveIntegerField(default=3, help_text="Maximum samples a customer can request at once.")
    # Business rule for request validation:
    # - Prevents customers requesting excessive samples
    # - Validated in serializer/view layer

    inventory_qty = models.PositiveIntegerField(null=True, blank=True, help_text="Current stock quantity. Null for mode-to-order (MTO) Products.")

    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT, db_index=True)
    is_active = models.BooleanField(default=True)
    return_policy = models.ForeignKey(ReturnPolicy, on_delete=models.SET_NULL, null=True, blank=True, related_name='products')

    # certifications = models.JSONField(
    #     null=True,
    #     blank=True,
    #     help_text="""
    #     Product certifications. Example:
    #     [
    #         {"type": "ISO 9001", "certificate_number": "ABC123", "expiry_date": "2025-12-31"},
    #         {"type": "Eco-Friendly", "certificate_number": null, "expiry_date": null},
    #         {"type": "FSSAI", "certificate_number": "XYZ789", "expiry_date": "2024-06-30"}
    #     ]
    #     """
    # )

    # branding_options = models.JSONField(
    #     null=True,
    #     blank=True,
    #     help_text="""
    #     Branding/customization options. Example:
    #     [
    #         {
    #             "method": "Screen Print",
    #             "print_area_mm": {"length": 100, "width": 80},
    #             "max_colors": 4,
    #             "setup_cost": "500.00",
    #             "per_unit_cost": "15.00",
    #             "position": "Front Center"
    #         },
    #         {
    #             "method": "Embroidery",
    #             "print_area_mm": {"length": 50, "width": 50},
    #             "max_colors": 6,
    #             "setup_cost": "800.00",
    #             "per_unit_cost": "25.00",
    #             "position": "Left Chest"
    #         }
    #     ]
    #     """
    # )

    # packaging_options = models.JSONField(
    #     null=True,
    #     blank=True,
    #     help_text="""
    #     Available packaging options. Example:
    #     [
    #         {"type": "Corrugated Box", "additional_cost": "0.00", "is_default": true},
    #         {"type": "Premium Box", "additional_cost": "25.00", "is_default": false},
    #         {"type": "Pouch", "additional_cost": "10.00", "is_default": false}
    #     ]
    #     """
    # )

    price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True, help_text="Unit price (INR)")
    
    price_tiers = models.JSONField(null=True, blank=True, help_text="""
        Quantity-based pricing tiers. Example:
        [
            {"min_qty": 100, "unit_price": "150.00", "currency": "INR"},
            {"min_qty": 500, "unit_price": "120.00", "currency": "INR"},
            {"min_qty": 1000, "unit_price": "95.00", "currency": "INR"}
        ]
        """)

    # material_specs = models.JSONField(
    #     null=True,
    #     blank=True,
    #     help_text="""
    #     Material specifications as JSON. Example:
    #     {
    #         "primary_material": "Cotton",
    #         "composition": {"cotton": 60, "polyester": 40},
    #         "gsm": 180,
    #         "finish": "Matte",
    #         "color": "Navy Blue"
    #     }
    #     """
    # )

    class Meta:
        db_table = 'catalogue_product'
        indexes = [
            models.Index(fields=['sku']),
            models.Index(fields=['supplier']),
            models.Index(fields=['category']),
            models.Index(fields=['status']),
            models.Index(fields=['is_active']),
            # models.Index(fields=['moq']),
            # models.Index(fields=['lead_time_days']),
            models.Index(fields=['created_at']),
        ]
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.title} - {self.sku}"
    
    @property
    def can_request_sample(self):
        """Check if samples can be requested for this product."""
        return self.sample_available and self.samples_available > 0
    
    @property
    def requestable_sample_count(self):
        """Returns max samples that can be requested right now."""
        if not self.sample_available:
            return 0
        return min(self.samples_available, self.max_samples_per_request)
    
    @property
    def is_published(self):
        return self.status == self.Status.PUBLISHED and self.is_active
    
    @property
    def is_in_stock(self):
        if self.inventory_qty is None:
            return True
        return self.inventory_qty > 0

    @property
    def dimensions_formatted(self):
        if all([self.length_mm, self.width_mm, self.height_mm]):
            return f"{self.length_mm} x {self.width_mm} x {self.height_mm}"
        return None
    
    @property
    def primary_image(self):
        """Returns the primary frontend image of the product."""
        return self.images.filter(is_primary=True).first() or self.images.first()
    
    def get_price_for_quantity(self, quantity):
        """
        Calculate unit price for given quantity based on price tiers.
        
        Logic: Find the highest tier where min_qty <= quantity
        Example: For qty=600 with tiers [100, 500, 1000], returns 500-tier price
        
        Returns:
            dict with unit_price and currency, or None if no tiers
        """
        if not self.price_tiers:
            return None
        
        applicable_tier = None
        for tier in sorted(self.price_tiers, key=lambda x: x.get('min_qty', 0)):
            if tier.get('min_qty', 0) <= quantity:
                applicable_tier = tier
        
        return applicable_tier

class ProductImage(TimeStampedModel):

    class ImageType(models.TextChoices):
        FRONT = 'front', 'Front View'
        ANGLE = 'angle', 'Angle View'
        PACKAGING = 'packaging', 'Packaging'
        DETAIL = 'detail', 'Detail/Close-up'
        LIFESTYLE = 'lifestyle', 'Lifestyle'
        OTHER = 'other', 'Other'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='products/%y/%m/')
    image_type = models.CharField(max_length=20, choices=ImageType.choices, default=ImageType.OTHER)
    alt_text = models.CharField(max_length=255, null=True, blank=True)
    is_primary = models.BooleanField(default=False)
    sort_order = models.PositiveIntegerField(default=0)
    width = models.PositiveIntegerField(null=True, blank=True)
    height = models.PositiveIntegerField(null=True, blank=True)
    file_size_bytes = models.PositiveIntegerField(null=True, blank=True)

    class Meta:
        db_table = 'catalogue_product_image'
        ordering = ['sort_order', 'created_at']
        indexes = [
            models.Index(fields=['product', 'image_type']),
            models.Index(fields=['product', 'is_primary']),
        ]
    
    def __str__(self):
        return f"{self.product.title} - {self.get_image_type_display()}"
    
    def save(self, *args, **kwargs):
        if self.image:
            try:
                if not self.width or not self.height:
                    from PIL import Image as PILImage

                    img = PILImage.open(self.image)
                    self.width, self.height = img.size
                if not self.file_size_bytes:
                    self.image.seek(0, 2)
                    self.file_size_bytes = self.image.tell()
                    self.image.seek(0)

            except Exception:
                pass
        
        if self.is_primary:
            ProductImage.objects.filter(product=self.product, is_primary=True).exclude(pk=self.pk).update(is_primary=False)
        
        super().save(*args, **kwargs)
