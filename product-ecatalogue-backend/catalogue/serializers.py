from rest_framework import serializers
from django.db import transaction
from .models import *

class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = [
            'id',
            'name',
            'slug',
            'description',
            'is_active',
            'product_count',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

        def validate_slug(self, value):
            queryset = Category.objects.filter(slug=value)
            if self.instance:
                queryset = queryset.exclude(pk=self.instance.pk)
            
            if queryset.exists():
                raise serializers.ValidationError(f"Category with slug '{value}' already exists")
            return value
    
    def get_product_count(self, obj):
        # 'obj' is the Category instance. 
        # Adjust 'products' to match your actual related_name in the Product model.
        return obj.products.count()
            

class ProductImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    image_type_display = serializers.CharField(source='get_image_type_display', read_only=True)

    class Meta:
        model = ProductImage
        fields = [
            'id',
            'image',
            'image_url',
            'image_type',
            'image_type_display',
            'alt_text',
            'is_primary',
            'sort_order',
            'width',
            'height',
        ]
        read_only_fields = [
            'id',
            'width',
            'height',
            'image_url',
        ]
    
    def get_image_url(self, obj):
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return None
    
    # def validate_image(self, value):
    #     max_size = 5 * 1024 * 1024 # 5MB in bytes
    #     if value.size > max_size:
    #         raise serializers.ValidationError(f"Image file too large. Maximum size is 5MB, got {value.size / (1024*1024):.2f}MB.")
        
    #     try:
    #         from PIL import Image
    #         img = Image.open(value)
    #         width, height = img.size

    #         min_dimension = 500 # Minimum 500x500

    #         if width < min_dimension or height < min_dimension:
    #             raise serializers.ValidationError(f"Image too small. Minimum dimentions are {min_dimension}x{min_dimension}px, "f"got {width}x{height}px.")
    #         value.seek(0)
    #     except ImportError:
    #         # PIL not available, skip dimension check
    #         pass
    #     except Exception as e:
    #         raise serializers.ValidationError(f"Invalid image file: {str(e)}")
        
    #     return value
    

class ProductImageCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = [
            'image',
            'image_type',
            'alt_text',
            'is_primary',
            'sort_order',
        ]


class ProductListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True, default=None)
    primary_image_url = serializers.SerializerMethodField()
    is_in_stock = serializers.ReadOnlyField()
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    can_request_sample = serializers.BooleanField(read_only=True)
    requestable_sample_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Product
        fields = [
            'id',
            'sku',
            'title',
            'slug',
            'status_display',
            'category',
            'category_name',
            'primary_image_url',
            'moq',
            'lead_time_days',
            'price',
            'price_tiers',
            'sample_available',
            'sample_cost',
            'is_in_stock',
            'status',
            'created_at',
            'samples_available',      
            'max_samples_per_request', 
            'can_request_sample',      
            'requestable_sample_count',
            'can_request_sample',       # NEW (from @property)
            'requestable_sample_count', # NEW (from @property)
        ]

    def get_primary_image_url(self, obj):
        primary = obj.primary_image
        if primary and primary.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(primary.image.url)
            return primary.image.url
        return None
    

class ProductDetailSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True, default=None)
    category_slug = serializers.CharField(source='category.slug', read_only=True, default=None)
    category_id = serializers.UUIDField(write_only=True, required=False)
    images = ProductImageSerializer(many=True, read_only=True)
    is_in_stock = serializers.ReadOnlyField()
    is_published = serializers.ReadOnlyField()
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    supplier_name = serializers.CharField(source='supplier.business_name', read_only=True, default=None)
    dimensions = serializers.CharField(source='dimensions_formatted', read_only=True)
    weight = serializers.IntegerField(source='weight_grams')

    can_request_sample = serializers.BooleanField(read_only=True)
    requestable_sample_count = serializers.IntegerField(read_only=True)
    
    class Meta:
        model = Product
        fields = [
            'id',
            'sku',
            'title',
            'slug',
            'description',
            'description',
            'tags',
            
            # Classification
            'category',
            'category_name',
            'category_slug',
            'category_id',
            'supplier',
            'supplier_name',
            
            # Ordering
            'moq',
            'lead_time_days',
            
            # Pricing
            'price',
            'price_tiers',
            
            # Physical
            'dimensions',
            'weight',
            
            # Customization
            # 'branding_options',
            # 'packaging_options',
            
            # Samples
            'sample_available',
            'sample_cost',
            'samples_available',        
            'max_samples_per_request',  
            'can_request_sample',       
            'requestable_sample_count',
            
            # Policies
            'return_policy',
            
            # Inventory
            'inventory_qty',
            'is_in_stock',
            
            # Status
            'status',
            'status_display',
            'is_active',
            'is_published',
            
            # Images
            'images',
            
            # Timestamps
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'is_published',
            'is_in_stock',
            'status_display',
            'created_at',
            'updated_at',
        ]

    def validate_sku(self, value):
        queryset = Product.objects.filter(sku=value)
        
        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)
        
        if queryset.exists():
            raise serializers.ValidationError(
                f"Product with SKU '{value}' already exists."
            )
        return value
    
    def validate_slug(self, value):
        queryset = Product.objects.filter(slug=value)
        
        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)
        
        if queryset.exists():
            raise serializers.ValidationError(
                f"Product with slug '{value}' already exists."
            )
        return value
    
    def validate_description(self, value):
        if value:
            word_count = len(value.split())
            if word_count < 80:
                # Soft warning - could change to ValidationError for hard requirement
                pass  # Allow but could log warning
        return value
    
    def validate_price_tiers(self, value):
        if value is None:
            return value
        
        if not isinstance(value, list):
            raise serializers.ValidationError("price_tiers must be a list.")
        
        for i, tier in enumerate(value):
            if not isinstance(tier, dict):
                raise serializers.ValidationError(
                    f"Tier at index {i} must be an object."
                )
            
            required_fields = ['min_qty', 'unit_price']
            for field in required_fields:
                if field not in tier:
                    raise serializers.ValidationError(
                        f"Tier at index {i} missing required field: {field}"
                    )
            if not isinstance(tier['min_qty'], int) or tier['min_qty'] < 1:
                raise serializers.ValidationError(
                    f"Tier at index {i}: min_qty must be a positive integer."
                )
            try:
                float(tier['unit_price'])
            except (ValueError, TypeError):
                raise serializers.ValidationError(
                    f"Tier at index {i}: unit_price must be a valid number."
                )
        
        return value
    
    def validate_moq(self, value):
        return value
    
    def validate(self, attrs):
        # MOQ should not exceed lowest price tier min_qty
        price_tiers = attrs.get('price_tiers') or (self.instance.price_tiers if self.instance else None)
        moq = attrs.get('moq') or (self.instance.moq if self.instance else None)
        
        if price_tiers and moq:
            min_tier_qty = min(tier.get('min_qty', float('inf')) for tier in price_tiers)
            if moq > min_tier_qty:
                raise serializers.ValidationError({
                    'moq': f"MOQ ({moq}) cannot be greater than lowest price tier quantity ({min_tier_qty})."
                })
        sample_available = attrs.get('sample_available', 
                                      self.instance.sample_available if self.instance else False)
        sample_cost = attrs.get('sample_cost')
        
        if sample_cost and not sample_available:
            raise serializers.ValidationError({
                'sample_cost': "Sample cost set but sample_available is False."
            })
        
        return attrs
    
    def update(self, instance, validated_data):
        category_id = validated_data.pop('category_id', None)
        
        if category_id is not None:
            try:
                validated_data['category'] = Category.objects.get(pk=category_id)
            except Category.DoesNotExist:
                raise serializers.ValidationError({
                    'category_id': f"Category with id '{category_id}' does not exist."
                })
        
        return super().update(instance, validated_data)
    
    def create(self, validated_data):
        category_id = validated_data.pop('category_id', None)
        
        if category_id:
            try:
                validated_data['category'] = Category.objects.get(pk=category_id)
            except Category.DoesNotExist:
                raise serializers.ValidationError({
                    'category_id': f"Category with id '{category_id}' does not exist."
                })
        
        return super().create(validated_data)


class SampleRequestSerializer(serializers.Serializer):
    """
    Serializer for requesting product samples.
    
    Usage:
        POST /api/v1/products/{slug}/request-sample/
        {
            "quantity": 2,
            "company_name": "Acme Corp",
            "contact_name": "John Doe",
            "contact_email": "john@acme.com",
            "contact_phone": "+91-9876543210",
            "shipping_address": "123 Business Park, Mumbai",
            "notes": "Need samples for client presentation"
        }
    """
    quantity = serializers.IntegerField(min_value=1)
    company_name = serializers.CharField(max_length=255)
    contact_name = serializers.CharField(max_length=255)
    contact_email = serializers.EmailField()
    contact_phone = serializers.CharField(max_length=20)
    shipping_address = serializers.CharField(max_length=500)
    notes = serializers.CharField(max_length=1000, required=False, allow_blank=True)
    
    def validate_quantity(self, value):
        """Validate quantity against product limits."""
        product = self.context.get('product')
        
        if not product:
            raise serializers.ValidationError("Product not found in context.")
        
        if not product.sample_available:
            raise serializers.ValidationError("Samples are not available for this product.")
        
        if product.samples_available <= 0:
            raise serializers.ValidationError("No samples currently in stock for this product.")
        
        if value > product.max_samples_per_request:
            raise serializers.ValidationError(
                f"Maximum {product.max_samples_per_request} samples allowed per request."
            )
        
        if value > product.samples_available:
            raise serializers.ValidationError(
                f"Only {product.samples_available} samples available. Please reduce quantity."
            )
        
        return value
    
    def create(self, validated_data):
        """
        Process sample request:
        1. Decrement samples_available
        2. Send notification email
        3. Return confirmation
        """
        product = self.context['product']
        quantity = validated_data['quantity']
        
        with transaction.atomic():
            # Lock the product row to prevent race conditions
            product = Product.objects.select_for_update().get(pk=product.pk)
            
            # Double-check availability (in case of concurrent requests)
            if product.samples_available < quantity:
                raise serializers.ValidationError(
                    f"Only {product.samples_available} samples available now."
                )
            
            # Decrement inventory
            product.samples_available -= quantity
            product.save(update_fields=['samples_available'])
        
        # Return the request details (you can also create a SampleRequest model record here)
        return {
            'product_id': str(product.id),
            'product_title': product.title,
            'quantity': quantity,
            'remaining_samples': product.samples_available,
            **validated_data
        }


class ProductCreateUpdateSerializer(ProductDetailSerializer):
    images = ProductImageCreateSerializer(many=True, required=False)
    class Meta(ProductDetailSerializer.Meta):
        pass
    
    def validate_images(self, value):
        return value
    
    def validate(self, attrs):
        attrs = super().validate(attrs)
        
        status = attrs.get('status', Product.Status.DRAFT)
        images = attrs.get('images', [])
        
        if status == Product.Status.PUBLISHED:
            if len(images) < 3:
                raise serializers.ValidationError({
                    'images': "Published products require at least 3 images (front, angle, packaging)."
                })
            
            image_types = [img.get('image_type') for img in images]
            required_types = ['front', 'angle', 'packaging']
            missing_types = [t for t in required_types if t not in image_types]
            
            if missing_types:
                raise serializers.ValidationError({
                    'images': f"Published products require images of type: {', '.join(missing_types)}"
                })
        
        return attrs
    
    def create(self, validated_data):
        images_data = validated_data.pop('images', [])
        
        product = super().create(validated_data)
        
        for image_data in images_data:
            ProductImage.objects.create(product=product, **image_data)
        
        return product
    
    def update(self, instance, validated_data):
        # Remove images from validated_data if present
        validated_data.pop('images', None)
        
        return super().update(instance, validated_data)
