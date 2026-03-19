"""
Orders Models
=============

Order and OrderLine models for MVP checkout flow.

MVP Flow:
    1. User (logged in) browses catalogue
    2. Frontend manages cart (localStorage)
    3. User submits checkout → Order created
    4. Email sent to backend team
    5. Backend team contacts buyer, processes manually

Models:
    - Order: Master order from buyer
    - OrderLine: Individual product line items

No Cart model - frontend handles cart state to reduce DB load.
"""

import uuid
from decimal import Decimal
from django.db import models
from django.core.validators import MinValueValidator
from django.utils import timezone


# ABSTRACT BASE MODEL

class TimeStampedModel(models.Model):
    """Abstract base model with timestamps."""
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


# ORDER MODEL

class Order(TimeStampedModel):
    """
    Master order entity.
    
    Represents a complete order from a buyer (Company/User).
    Contains one or more OrderLines (products).
    
    MVP Status Flow:
        draft → submitted → confirmed → processing → completed
                    ↓
                cancelled
    
    - draft: Order being created (not used in MVP, frontend handles cart)
    - submitted: User completed checkout, email sent to backend
    - confirmed: Backend team confirmed with buyer
    - processing: Order being fulfilled
    - completed: Order delivered/closed
    - cancelled: Order cancelled
    """
    
    class Status(models.TextChoices):
        DRAFT = 'draft', 'Draft'
        # Order being created (reserved for future cart persistence)
        
        SUBMITTED = 'submitted', 'Submitted'
        # User completed checkout, awaiting backend team action
        
        CONFIRMED = 'confirmed', 'Confirmed'
        # Backend team confirmed order with buyer
        
        PROCESSING = 'processing', 'Processing'
        # Order is being fulfilled
        
        COMPLETED = 'completed', 'Completed'
        # Order delivered/closed
        
        CANCELLED = 'cancelled', 'Cancelled'
        # Order cancelled
    
    class PaymentStatus(models.TextChoices):
        PENDING = 'pending', 'Pending'
        # No payment received
        
        PARTIAL = 'partial', 'Partially Paid'
        # Advance payment received
        
        PAID = 'paid', 'Fully Paid'
        # Complete payment received

    # IDENTIFICATION
    
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    
    order_number = models.CharField(
        max_length=20,
        unique=True,
        editable=False,
        help_text="Auto-generated order number: ORD-2024-0001"
    )
    # Format: ORD-{YEAR}-{SEQUENCE}
    # Generated in save() method
    
    # BUYER INFO
    
    company = models.ForeignKey(
        'accounts.Company',
        on_delete=models.PROTECT,
        related_name='orders',
        help_text="Buyer company"
    )
    # PROTECT: Don't allow company deletion if orders exist
    # Required: User must be logged in (MVP requirement)
    
    user = models.ForeignKey(
        'accounts.User',
        on_delete=models.PROTECT,
        related_name='orders',
        help_text="User who placed the order"
    )
    # PROTECT: Don't allow user deletion if orders exist
    # Required: Authenticated user only
    
    # Contact info (denormalized for order snapshot)
    contact_name = models.CharField(
        max_length=255,
        help_text="Contact person name"
    )
    
    contact_email = models.EmailField(
        help_text="Contact email for order updates"
    )
    
    contact_phone = models.CharField(
        max_length=20,
        help_text="Contact phone number"
    )
    
    # ADDRESSES
    
    shipping_address = models.JSONField(
        help_text="""
        Shipping address as JSON:
        {
            "name": "Acme Corp",
            "line1": "123 Business Park",
            "line2": "Floor 5",
            "city": "Mumbai",
            "state": "Maharashtra",
            "state_code": "27",
            "pincode": "400001",
            "country": "India",
            "phone": "+919876543210"
        }
        """
    )
    
    billing_address = models.JSONField(
        help_text="Billing address (same structure as shipping)"
    )
    
    # AMOUNTS
    
    subtotal = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00'))],
        help_text="Sum of all line totals before tax"
    )
    
    tax_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00'))],
        help_text="Total tax amount"
    )
    
    shipping_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00'))],
        help_text="Shipping charges"
    )
    
    discount_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00'))],
        help_text="Total discount applied"
    )
    
    total_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00'))],
        help_text="Final order total (subtotal + tax + shipping - discount)"
    )
    
    currency = models.CharField(
        max_length=3,
        default='INR',
        help_text="Currency code (ISO 4217)"
    )
    
    # STATUS
    
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.SUBMITTED,
        help_text="Order status"
    )
    # Default: SUBMITTED (since MVP doesn't have draft/cart state)
    
    payment_status = models.CharField(
        max_length=20,
        choices=PaymentStatus.choices,
        default=PaymentStatus.PENDING,
        help_text="Payment status"
    )
    
    # NOTES
    
    customer_notes = models.TextField(
        null=True,
        blank=True,
        help_text="Notes/requirements from buyer"
    )
    # Buyer can add special instructions, delivery preferences, etc.
    
    internal_notes = models.TextField(
        null=True,
        blank=True,
        help_text="Internal notes (visible to backend team only)"
    )
    # Backend team notes - not visible to buyer
    
    # EMAIL TRACKING
    
    notification_sent_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="When order notification email was sent"
    )
    # Track if/when email was sent to backend team

    class Meta:
        db_table = 'orders_order'
        ordering = ['-created_at']
        
        indexes = [
            models.Index(fields=['order_number']),
            models.Index(fields=['company']),
            models.Index(fields=['user']),
            models.Index(fields=['status']),
            models.Index(fields=['payment_status']),
            models.Index(fields=['created_at']),
        ]

    def __str__(self):
        return f"{self.order_number} - {self.company.name}"
    
    def save(self, *args, **kwargs):
        """Generate order number on first save."""
        if not self.order_number:
            self.order_number = self._generate_order_number()
        super().save(*args, **kwargs)
    
    def _generate_order_number(self):
        """
        Generate order number: ORD-2024-0001
        
        Format: ORD-{YEAR}-{SEQUENCE}
        Sequence resets each year.
        """
        year = timezone.now().year
        prefix = f"ORD-{year}-"
        
        # Get last order number for this year
        last_order = Order.objects.filter(
            order_number__startswith=prefix
        ).order_by('-order_number').first()
        
        if last_order:
            # Extract sequence and increment
            last_sequence = int(last_order.order_number.split('-')[-1])
            new_sequence = last_sequence + 1
        else:
            new_sequence = 1
        
        return f"{prefix}{new_sequence:04d}"
    
    def calculate_totals(self):
        """
        Recalculate order totals from line items.
        
        Call this after adding/modifying order lines.
        """
        lines = self.lines.all()
        
        self.subtotal = sum(line.line_total for line in lines)
        # Tax calculation would go here (GST logic)
        # For MVP, tax can be calculated manually by backend team
        self.total_amount = (
            self.subtotal + 
            self.tax_amount + 
            self.shipping_amount - 
            self.discount_amount
        )
        self.save(update_fields=['subtotal', 'total_amount', 'updated_at'])
    
    @property
    def line_count(self):
        """Number of line items in order."""
        return self.lines.count()
    
    @property
    def total_quantity(self):
        """Total quantity of all items."""
        return sum(line.quantity for line in self.lines.all())
    
    @property
    def is_editable(self):
        """Check if order can be modified."""
        return self.status in [self.Status.DRAFT, self.Status.SUBMITTED]
    
    @property
    def can_cancel(self):
        """Check if order can be cancelled."""
        return self.status in [
            self.Status.DRAFT, 
            self.Status.SUBMITTED, 
            self.Status.CONFIRMED
        ]


# ORDER LINE MODEL

class OrderLine(TimeStampedModel):
    """
    Individual line item in an order.
    
    Each line represents a single product with quantity,
    pricing, and customization details.
    
    MVP: Simple status (pending/confirmed/cancelled)
    Future: Full workflow (in_production, dispatched, delivered)
    """
    
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        # Awaiting confirmation
        
        CONFIRMED = 'confirmed', 'Confirmed'
        # Line item confirmed
        
        CANCELLED = 'cancelled', 'Cancelled'
        # Line item cancelled

    # IDENTIFICATION
    
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='lines',
        help_text="Parent order"
    )
    # CASCADE: Delete lines when order is deleted
    
    product = models.ForeignKey(
        'catalogue.Product',
        on_delete=models.PROTECT,
        related_name='order_lines',
        help_text="Product ordered"
    )
    # PROTECT: Don't allow product deletion if order lines exist
    
    # -------------------------------------------------------------------------
    # SNAPSHOT DATA
    # -------------------------------------------------------------------------
    # Denormalized product data at time of order
    # Ensures order history is preserved even if product changes
    
    product_title = models.CharField(
        max_length=255,
        help_text="Product title at time of order"
    )
    
    product_sku = models.CharField(
        max_length=100,
        help_text="Product SKU at time of order"
    )
    
    # QUANTITY & PRICING
    
    quantity = models.PositiveIntegerField(
        validators=[MinValueValidator(1)],
        help_text="Quantity ordered"
    )
    
    unit_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.00'))],
        help_text="Price per unit at time of order"
    )
    
    branding_cost = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00'))],
        help_text="Branding/customization cost per unit"
    )
    
    packaging_cost = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00'))],
        help_text="Packaging cost per unit"
    )
    
    line_total = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00'))],
        help_text="Total for this line: (unit_price + branding + packaging) × quantity"
    )
    
    # CUSTOMIZATION
    
    branding_details = models.JSONField(
        null=True,
        blank=True,
        help_text="""
        Branding/customization details as JSON:
        {
            "method": "screen_print",
            "position": "front_center",
            "colors": ["#FF0000", "#FFFFFF"],
            "logo_url": "https://...",
            "text": "Company Name",
            "notes": "Use high-resolution logo"
        }
        """
    )
    
    packaging_option = models.CharField(
        max_length=100,
        null=True,
        blank=True,
        help_text="Selected packaging option"
    )
    # e.g., "Premium Box", "Eco-friendly", "Standard"
    
    special_instructions = models.TextField(
        null=True,
        blank=True,
        help_text="Special instructions for this line item"
    )
    
    # STATUS
    
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        help_text="Line item status"
    )

    class Meta:
        db_table = 'orders_orderline'
        ordering = ['created_at']
        
        indexes = [
            models.Index(fields=['order']),
            models.Index(fields=['product']),
            models.Index(fields=['status']),
        ]

    def __str__(self):
        return f"{self.order.order_number} - {self.product_title} × {self.quantity}"
    
    def save(self, *args, **kwargs):
        """Calculate line total before saving."""
        self.line_total = self.calculate_line_total()
        super().save(*args, **kwargs)
    
    def calculate_line_total(self):
        """Calculate total for this line."""
        unit_total = self.unit_price + self.branding_cost + self.packaging_cost
        return unit_total * self.quantity
    
    @property
    def unit_total(self):
        """Total cost per unit (base + branding + packaging)."""
        return self.unit_price + self.branding_cost + self.packaging_cost