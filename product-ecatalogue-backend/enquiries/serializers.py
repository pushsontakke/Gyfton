"""
Enquiries Serializers
=====================

Serializers for Enquiry model.
"""

from decimal import Decimal
from rest_framework import serializers
from django.db import transaction

from .models import Enquiry
from catalogue.models import Product


class EnquiryCreateSerializer(serializers.Serializer):
    """
    Serializer for creating a new enquiry/quote request.
    
    Expected payload:
    {
        "product_id": "uuid",
        "quantity": 100,
        "contact_name": "John Doe",
        "contact_email": "john@company.com",
        "contact_phone": "+919876543210",
        "message": "Need these for Diwali event",
        "branding_required": true,
        "branding_details": "Logo on front, 2 colors",
        "required_by_date": "2025-03-15",
        "delivery_location": "Mumbai, Maharashtra"
    }
    """
    
    # Product
    product_id = serializers.UUIDField()
    quantity = serializers.IntegerField(min_value=1)
    
    # Contact (pre-filled from user, can be edited)
    contact_name = serializers.CharField(max_length=100)
    contact_email = serializers.EmailField()
    contact_phone = serializers.CharField(max_length=20)
    
    # Additional details
    message = serializers.CharField(required=False, allow_blank=True, default='')
    branding_required = serializers.BooleanField(required=False, default=False)
    branding_details = serializers.CharField(required=False, allow_blank=True, default='')
    
    # Delivery
    required_by_date = serializers.DateField(required=False, allow_null=True)
    delivery_location = serializers.CharField(required=False, allow_blank=True, max_length=255, default='')
    
    def validate_product_id(self, value):
        """Validate product exists and is available."""
        try:
            product = Product.objects.get(id=value, is_active=True)
            self._product = product
        except Product.DoesNotExist:
            raise serializers.ValidationError("Product not found or not available.")
        return value
    
    def validate_quantity(self, value):
        """Validate quantity meets MOQ."""
        # MOQ validation happens after product is validated
        return value
    
    def validate(self, attrs):
        """Cross-field validation."""
        product = getattr(self, '_product', None)
        
        if product:
            # Check MOQ
            if attrs['quantity'] < product.moq:
                raise serializers.ValidationError({
                    'quantity': f"Minimum order quantity is {product.moq} units."
                })
        
        return attrs
    
    @transaction.atomic
    def create(self, validated_data):
        """Create enquiry."""
        product = self._product
        user = self.context['request'].user
        
        # Get unit price from product
        unit_price = None
        if product.price:
            unit_price = Decimal(str(product.price))
        elif product.price_tiers:
            # Get price for the requested quantity
            quantity = validated_data['quantity']
            sorted_tiers = sorted(
                product.price_tiers,
                key=lambda x: x.get('min_qty', 0),
                reverse=True
            )
            for tier in sorted_tiers:
                if quantity >= tier.get('min_qty', 0):
                    unit_price = Decimal(str(tier.get('unit_price', 0)))
                    break
            if unit_price is None and product.price_tiers:
                unit_price = Decimal(str(product.price_tiers[0].get('unit_price', 0)))
        
        # Create enquiry
        enquiry = Enquiry.objects.create(
            product=product,
            product_title=product.title,
            product_sku=product.sku,
            quantity=validated_data['quantity'],
            unit_price=unit_price,
            user=user,
            company=user.company,
            contact_name=validated_data['contact_name'],
            contact_email=validated_data['contact_email'],
            contact_phone=validated_data['contact_phone'],
            message=validated_data.get('message', ''),
            branding_required=validated_data.get('branding_required', False),
            branding_details=validated_data.get('branding_details', ''),
            required_by_date=validated_data.get('required_by_date'),
            delivery_location=validated_data.get('delivery_location', ''),
        )
        
        return enquiry


class EnquiryListSerializer(serializers.ModelSerializer):
    """
    Serializer for listing enquiries (user's own enquiries).
    """
    
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Enquiry
        fields = [
            'id',
            'enquiry_number',
            'product_title',
            'product_sku',
            'quantity',
            'unit_price',
            'estimated_total',
            'contact_name',
            'contact_email',
            'status',
            'status_display',
            'created_at',
        ]


class EnquiryDetailSerializer(serializers.ModelSerializer):
    """
    Full enquiry detail serializer.
    """
    
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    company_name = serializers.CharField(source='company.name', read_only=True, default=None)
    
    class Meta:
        model = Enquiry
        fields = [
            'id',
            'enquiry_number',
            'product',
            'product_title',
            'product_sku',
            'quantity',
            'unit_price',
            'estimated_total',
            'user',
            'company',
            'company_name',
            'contact_name',
            'contact_email',
            'contact_phone',
            'message',
            'branding_required',
            'branding_details',
            'required_by_date',
            'delivery_location',
            'status',
            'status_display',
            'internal_notes',
            'converted_order',
            'created_at',
            'updated_at',
            'contacted_at',
            'quoted_at',
        ]
        read_only_fields = [
            'id', 'enquiry_number', 'product_title', 'product_sku',
            'estimated_total', 'user', 'company', 'created_at', 'updated_at',
        ]


class EnquiryAdminUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for admin/ops to update enquiry status.
    """
    
    class Meta:
        model = Enquiry
        fields = [
            'status',
            'internal_notes',
        ]