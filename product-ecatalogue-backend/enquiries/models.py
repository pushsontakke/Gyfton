"""
Enquiries Models
================

Models for product quote/enquiry requests.

Flow:
    1. User browses product
    2. Clicks "Request for Quote"
    3. Fills enquiry form (quantity, message, contact)
    4. Enquiry saved to DB
    5. Email sent to internal team
    6. Team contacts customer with quote
"""

import uuid
from django.db import models
from django.conf import settings
from django.utils import timezone


class Enquiry(models.Model):
    """
    Product enquiry / quote request.
    
    Stores user's request for pricing/quote on a specific product.
    """
    
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        CONTACTED = 'contacted', 'Contacted'
        QUOTED = 'quoted', 'Quote Sent'
        CONVERTED = 'converted', 'Converted to Order'
        CLOSED = 'closed', 'Closed'
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    enquiry_number = models.CharField(max_length=20, unique=True, editable=False)
    
    # Product details
    product = models.ForeignKey(
        'catalogue.Product',
        on_delete=models.SET_NULL,
        null=True,
        related_name='enquiries'
    )
    product_title = models.CharField(max_length=255)  # Snapshot
    product_sku = models.CharField(max_length=50)  # Snapshot
    quantity = models.PositiveIntegerField()
    
    # Pricing snapshot (at time of enquiry)
    unit_price = models.DecimalField(
        max_digits=12, 
        decimal_places=2,
        null=True,
        blank=True,
        help_text="Unit price at time of enquiry"
    )
    estimated_total = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        null=True,
        blank=True,
        help_text="Estimated total (quantity * unit_price)"
    )
    
    # User & Company (logged in user)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='enquiries'
    )
    company = models.ForeignKey(
        'accounts.Company',
        on_delete=models.SET_NULL,
        null=True,
        related_name='enquiries'
    )
    
    # Contact details (pre-filled from user, can be edited)
    contact_name = models.CharField(max_length=100)
    contact_email = models.EmailField()
    contact_phone = models.CharField(max_length=20)
    
    # Additional details
    message = models.TextField(
        blank=True,
        help_text="Additional requirements or questions"
    )
    branding_required = models.BooleanField(default=False)
    branding_details = models.TextField(
        blank=True,
        help_text="Branding requirements if any"
    )
    
    # Delivery requirements
    required_by_date = models.DateField(
        null=True,
        blank=True,
        help_text="When does the customer need the products"
    )
    delivery_location = models.CharField(
        max_length=255,
        blank=True,
        help_text="City/State for delivery"
    )
    
    # Status tracking
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING
    )
    
    # Internal notes (for team)
    internal_notes = models.TextField(
        blank=True,
        help_text="Internal notes (not visible to customer)"
    )
    
    # Converted order reference
    converted_order = models.ForeignKey(
        'orders.Order',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='source_enquiry'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    contacted_at = models.DateTimeField(null=True, blank=True)
    quoted_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'enquiries'
        ordering = ['-created_at']
        verbose_name = 'Enquiry'
        verbose_name_plural = 'Enquiries'
    
    def __str__(self):
        return f"{self.enquiry_number} - {self.product_title}"
    
    def save(self, *args, **kwargs):
        if not self.enquiry_number:
            self.enquiry_number = self._generate_enquiry_number()
        
        # Calculate estimated total
        if self.unit_price and self.quantity:
            self.estimated_total = self.unit_price * self.quantity
        
        super().save(*args, **kwargs)
    
    def _generate_enquiry_number(self):
        """Generate enquiry number: ENQ-2025-0001"""
        year = timezone.now().year
        prefix = f"ENQ-{year}-"
        
        # Get last enquiry number for this year
        last_enquiry = Enquiry.objects.filter(
            enquiry_number__startswith=prefix
        ).order_by('-enquiry_number').first()
        
        if last_enquiry:
            try:
                last_num = int(last_enquiry.enquiry_number.split('-')[-1])
                new_num = last_num + 1
            except (ValueError, IndexError):
                new_num = 1
        else:
            new_num = 1
        
        return f"{prefix}{new_num:04d}"
    
    def mark_as_contacted(self):
        """Mark enquiry as contacted."""
        self.status = self.Status.CONTACTED
        self.contacted_at = timezone.now()
        self.save(update_fields=['status', 'contacted_at', 'updated_at'])
    
    def mark_as_quoted(self):
        """Mark enquiry as quote sent."""
        self.status = self.Status.QUOTED
        self.quoted_at = timezone.now()
        self.save(update_fields=['status', 'quoted_at', 'updated_at'])
    
    def convert_to_order(self, order):
        """Link enquiry to converted order."""
        self.status = self.Status.CONVERTED
        self.converted_order = order
        self.save(update_fields=['status', 'converted_order', 'updated_at'])