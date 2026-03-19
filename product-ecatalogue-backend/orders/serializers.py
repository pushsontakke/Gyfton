"""
Orders Serializers
==================

Serializers for Order and OrderLine models.

MVP Checkout Flow:
    1. User adds items to cart (frontend)
    2. User submits checkout with OrderCreateSerializer
    3. Order + OrderLines created
    4. Email sent to backend team
    5. Backend team processes manually
"""

from decimal import Decimal
from rest_framework import serializers
from django.db import transaction

from .models import Order, OrderLine
from catalogue.models import Product
from catalogue.serializers import ProductListSerializer


# ORDER LINE SERIALIZERS

class OrderLineSerializer(serializers.ModelSerializer):
    """
    Full OrderLine serializer for reading.
    """
    product_detail = ProductListSerializer(source='product', read_only=True)
    unit_total = serializers.ReadOnlyField()
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = OrderLine
        fields = [
            'id',
            'product',
            'product_detail',
            'product_title',
            'product_sku',
            'quantity',
            'unit_price',
            'branding_cost',
            'packaging_cost',
            'unit_total',
            'line_total',
            'branding_details',
            'packaging_option',
            'special_instructions',
            'status',
            'status_display',
            'created_at',
        ]
        read_only_fields = [
            'id',
            'product_title',
            'product_sku',
            'line_total',
            'status',
            'created_at',
        ]


class OrderLineCreateSerializer(serializers.Serializer):
    """
    Serializer for creating order lines during checkout.
    
    Accepts minimal data from frontend cart:
    - product_id
    - quantity
    - branding_details (optional)
    - packaging_option (optional)
    - special_instructions (optional)
    """
    product_id = serializers.UUIDField()
    quantity = serializers.IntegerField(min_value=1)
    branding_details = serializers.JSONField(required=False, allow_null=True)
    packaging_option = serializers.CharField(max_length=100, required=False, allow_blank=True)
    special_instructions = serializers.CharField(required=False, allow_blank=True)
    
    def validate_product_id(self, value):
        """Validate product exists and is available."""
        try:
            product = Product.objects.get(
                pk=value,
                is_active=True,
                status='published'
            )
        except Product.DoesNotExist:
            raise serializers.ValidationError("Product not found or unavailable.")
        
        return value
    
    def validate(self, attrs):
        """Validate quantity against MOQ."""
        product = Product.objects.get(pk=attrs['product_id'])
        quantity = attrs['quantity']
        
        if quantity < product.moq:
            raise serializers.ValidationError({
                'quantity': f"Minimum order quantity is {product.moq} for this product."
            })
        
        attrs['_product'] = product
        return attrs


# ORDER SERIALIZERS

class OrderListSerializer(serializers.ModelSerializer):
    """
    Lightweight Order serializer for list views.
    """
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    payment_status_display = serializers.CharField(source='get_payment_status_display', read_only=True)
    company_name = serializers.CharField(source='company.name', read_only=True)
    line_count = serializers.ReadOnlyField()
    total_quantity = serializers.ReadOnlyField()
    
    class Meta:
        model = Order
        fields = [
            'id',
            'order_number',
            'company',
            'company_name',
            'contact_name',
            'contact_email',
            'status',
            'status_display',
            'payment_status',
            'payment_status_display',
            'subtotal',
            'total_amount',
            'currency',
            'line_count',
            'total_quantity',
            'created_at',
        ]


class OrderDetailSerializer(serializers.ModelSerializer):
    """
    Full Order serializer for detail views.
    """
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    payment_status_display = serializers.CharField(source='get_payment_status_display', read_only=True)
    company_name = serializers.CharField(source='company.name', read_only=True)
    user_name = serializers.CharField(source='user.full_name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    lines = OrderLineSerializer(many=True, read_only=True)
    line_count = serializers.ReadOnlyField()
    total_quantity = serializers.ReadOnlyField()
    is_editable = serializers.ReadOnlyField()
    can_cancel = serializers.ReadOnlyField()
    
    class Meta:
        model = Order
        fields = [
            'id',
            'order_number',
            
            # Buyer
            'company',
            'company_name',
            'user',
            'user_name',
            'user_email',
            'contact_name',
            'contact_email',
            'contact_phone',
            
            # Addresses
            'shipping_address',
            'billing_address',
            
            # Amounts
            'subtotal',
            'tax_amount',
            'shipping_amount',
            'discount_amount',
            'total_amount',
            'currency',
            
            # Status
            'status',
            'status_display',
            'payment_status',
            'payment_status_display',
            'is_editable',
            'can_cancel',
            
            # Notes
            'customer_notes',
            'internal_notes',
            
            # Lines
            'lines',
            'line_count',
            'total_quantity',
            
            # Tracking
            'notification_sent_at',
            
            # Timestamps
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'order_number',
            'company',
            'user',
            'subtotal',
            'total_amount',
            'status',
            'notification_sent_at',
            'created_at',
            'updated_at',
        ]


class OrderCreateSerializer(serializers.Serializer):
    """
    Serializer for creating orders (checkout).
    
    Accepts:
    - Contact info
    - Addresses
    - Line items (cart contents)
    - Customer notes
    
    Creates Order + OrderLines in single transaction.
    """
    # Contact info
    contact_name = serializers.CharField(max_length=255)
    contact_email = serializers.EmailField()
    contact_phone = serializers.CharField(max_length=20)
    
    # Addresses
    shipping_address = serializers.JSONField()
    billing_address = serializers.JSONField(required=False)
    same_as_shipping = serializers.BooleanField(default=False, write_only=True)
    
    # Line items
    items = OrderLineCreateSerializer(many=True)
    
    # Notes
    customer_notes = serializers.CharField(required=False, allow_blank=True)
    
    def validate_shipping_address(self, value):
        """Validate shipping address has required fields."""
        required_fields = ['line1', 'city', 'state', 'pincode']
        missing = [f for f in required_fields if not value.get(f)]
        
        if missing:
            raise serializers.ValidationError(
                f"Missing required fields: {', '.join(missing)}"
            )
        return value
    
    def validate_items(self, value):
        """Ensure at least one item in order."""
        if not value:
            raise serializers.ValidationError("Order must have at least one item.")
        return value
    
    def validate(self, attrs):
        """Handle billing address logic."""
        if attrs.get('same_as_shipping', False):
            attrs['billing_address'] = attrs['shipping_address']
        elif not attrs.get('billing_address'):
            raise serializers.ValidationError({
                'billing_address': "Billing address is required (or set same_as_shipping=true)"
            })
        return attrs
    
    @transaction.atomic
    def create(self, validated_data):
        """Create order with line items."""
        items_data = validated_data.pop('items')
        validated_data.pop('same_as_shipping', None)
        
        user = self.context['request'].user
        
        # Create order
        order = Order.objects.create(
            company=user.company,
            user=user,
            **validated_data
        )
        
        # Create order lines
        subtotal = Decimal('0.00')
        
        for item_data in items_data:
            product = item_data['_product']
            quantity = item_data['quantity']
            
            # Get unit price from product price tiers
            unit_price = self._get_unit_price(product, quantity)
            
            # Create line
            line = OrderLine.objects.create(
                order=order,
                product=product,
                product_title=product.title,
                product_sku=product.sku,
                quantity=quantity,
                unit_price=unit_price,
                branding_details=item_data.get('branding_details'),
                packaging_option=item_data.get('packaging_option', ''),
                special_instructions=item_data.get('special_instructions', ''),
            )
            
            subtotal += line.line_total
        
        # Update order totals
        order.subtotal = subtotal
        order.total_amount = subtotal  # Tax/shipping added manually in MVP
        order.save(update_fields=['subtotal', 'total_amount', 'updated_at'])
        
        return order
    
    def _get_unit_price(self, product, quantity):
        """
        Get unit price - uses simple price field first, 
        falls back to price_tiers if available.
        """
        # Use simple price if available
        if product.price:
            return product.price
        
        # Fallback to price tiers
        if not product.price_tiers:
            return Decimal('0.00')
        
        sorted_tiers = sorted(
            product.price_tiers,
            key=lambda x: x.get('min_qty', 0),
            reverse=True
        )
        
        for tier in sorted_tiers:
            if quantity >= tier.get('min_qty', 0):
                return Decimal(str(tier.get('unit_price', 0)))
        
        return Decimal(str(product.price_tiers[0].get('unit_price', 0)))
    
    def to_representation(self, instance):
        """Return full order detail after creation."""
        return OrderDetailSerializer(instance).data


class OrderUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating order (backend team).
    
    Only certain fields can be updated.
    """
    class Meta:
        model = Order
        fields = [
            'status',
            'payment_status',
            'tax_amount',
            'shipping_amount',
            'discount_amount',
            'internal_notes',
        ]
    
    def validate_status(self, value):
        """Validate status transition."""
        if self.instance:
            current = self.instance.status
            
            # Define valid transitions
            valid_transitions = {
                Order.Status.SUBMITTED: [Order.Status.CONFIRMED, Order.Status.CANCELLED],
                Order.Status.CONFIRMED: [Order.Status.PROCESSING, Order.Status.CANCELLED],
                Order.Status.PROCESSING: [Order.Status.COMPLETED, Order.Status.CANCELLED],
                Order.Status.COMPLETED: [],  # Terminal state
                Order.Status.CANCELLED: [],  # Terminal state
            }
            
            if value not in valid_transitions.get(current, []) and value != current:
                raise serializers.ValidationError(
                    f"Cannot transition from {current} to {value}"
                )
        
        return value
    
    def update(self, instance, validated_data):
        """Update order and recalculate total if amounts changed."""
        amount_fields = ['tax_amount', 'shipping_amount', 'discount_amount']
        amounts_changed = any(f in validated_data for f in amount_fields)
        
        instance = super().update(instance, validated_data)
        
        if amounts_changed:
            instance.total_amount = (
                instance.subtotal +
                instance.tax_amount +
                instance.shipping_amount -
                instance.discount_amount
            )
            instance.save(update_fields=['total_amount', 'updated_at'])
        
        return instance


class OrderCancelSerializer(serializers.Serializer):
    """
    Serializer for cancelling order.
    """
    reason = serializers.CharField(required=False, allow_blank=True)
    
    def validate(self, attrs):
        order = self.context.get('order')
        if order and not order.can_cancel:
            raise serializers.ValidationError(
                f"Order in '{order.status}' status cannot be cancelled."
            )
        return attrs