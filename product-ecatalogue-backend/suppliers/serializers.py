from rest_framework import serializers
from django.core.validators import RegexValidator
from .models import Supplier



class SupplierListSerializer(serializers.ModelSerializer):
    """
    Lightweight Supplier serializer for list views.
    
    Use cases:
    - Supplier directory
    - Search results
    - Admin listings
    """
    business_type_display = serializers.CharField(source='get_business_type_display', read_only=True)
    onboarding_status_display = serializers.CharField(source='get_onboarding_status_display', read_only=True)
    risk_rating_display = serializers.CharField(source='get_risk_rating_display', read_only=True, default=None)
    product_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Supplier
        fields = [
            'id',
            'business_name',
            'slug',
            'business_type',
            'business_type_display',
            'category_expertise',
            'onboarding_status',
            'onboarding_status_display',
            'is_live',
            'is_active',
            'supplier_score',
            'risk_rating',
            'risk_rating_display',
            'product_count',
            'created_at',
        ]
    
    def get_product_count(self, obj):
        """Count active products from this supplier."""
        return obj.products.filter(is_active=True).count()


class SupplierDetailSerializer(serializers.ModelSerializer):
    """
    Full Supplier serializer for detail views.
    
    Use cases:
    - Supplier profile page
    - Supplier dashboard
    - Admin detail view
    """
    business_type_display = serializers.CharField(source='get_business_type_display', read_only=True)
    onboarding_status_display = serializers.CharField(source='get_onboarding_status_display', read_only=True)
    risk_rating_display = serializers.CharField(source='get_risk_rating_display', read_only=True, default=None)
    
    # Computed properties
    can_receive_orders = serializers.ReadOnlyField()
    is_fully_verified = serializers.ReadOnlyField()
    kyc_completion_percentage = serializers.ReadOnlyField()
    primary_warehouse = serializers.ReadOnlyField()
    
    class Meta:
        model = Supplier
        fields = [
            # Identification
            'id',
            'business_name',
            'slug',
            'business_type',
            'business_type_display',
            
            # Tax & Legal
            'gstin',
            'pan',
            'cin',
            'msme_number',
            
            # Address
            'registered_address',
            'warehouse_addresses',
            'primary_warehouse',
            
            # Contact
            'contact_person_name',
            'contact_email',
            'contact_phone',
            
            # Capabilities
            'category_expertise',
            'branding_methods',
            'packaging_capabilities',
            'max_monthly_capacity',
            'standard_lead_time_days',
            'logistics_capability',
            
            # Bank (masked for security)
            'bank_account_name',
            'bank_name',
            'bank_branch',
            # Note: bank_account_number and bank_ifsc not exposed in detail
            
            # Verification Status
            'gstin_verified',
            'pan_verified',
            'bank_verified',
            'kyc_verified',
            'catalogue_qc_passed',
            'contract_signed',
            'is_fully_verified',
            'kyc_completion_percentage',
            
            # Onboarding
            'onboarding_status',
            'onboarding_status_display',
            
            # Scoring
            'supplier_score',
            'risk_rating',
            'risk_rating_display',
            
            # Status
            'is_active',
            'is_live',
            'can_receive_orders',
            
            # Timestamps
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'slug',
            'gstin_verified',
            'pan_verified',
            'bank_verified',
            'kyc_verified',
            'catalogue_qc_passed',
            'contract_signed',
            'onboarding_status',
            'supplier_score',
            'risk_rating',
            'is_live',
            'created_at',
            'updated_at',
        ]


class SupplierPublicSerializer(serializers.ModelSerializer):
    """
    Public Supplier serializer (for buyers).
    
    Limited info - no sensitive data like tax IDs, bank details.
    
    Use cases:
    - Product detail page (supplier info)
    - Supplier catalogue for buyers
    """
    business_type_display = serializers.CharField(source='get_business_type_display', read_only=True)
    
    class Meta:
        model = Supplier
        fields = [
            'id',
            'business_name',
            'slug',
            'business_type',
            'business_type_display',
            'category_expertise',
            'branding_methods',
            'packaging_capabilities',
            'standard_lead_time_days',
            'supplier_score',
        ]


class SupplierRegistrationSerializer(serializers.ModelSerializer):
    """
    Serializer for initial supplier registration.
    
    Step 1 of onboarding - basic business info and contact.
    Creates supplier + admin user in single transaction.
    """    
    # Admin user fields
    admin_email = serializers.EmailField(write_only=True)
    admin_full_name = serializers.CharField(max_length=255, write_only=True)
    admin_phone = serializers.CharField(max_length=20, required=False, allow_blank=True, write_only=True)
    admin_password = serializers.CharField(write_only=True, style={'input_type': 'password'}, min_length=8)
    admin_password_confirm = serializers.CharField(write_only=True, style={'input_type': 'password'})
    
    class Meta:
        model = Supplier
        fields = [
            # Business Identity
            'business_name',
            'business_type',
            
            # Tax IDs
            'gstin',
            'pan',
            'cin',
            'msme_number',
            
            # Address
            'registered_address',
            
            # Contact
            'contact_person_name',
            'contact_email',
            'contact_phone',
            
            # Initial Capabilities (optional at registration)
            'category_expertise',
            
            # Admin user
            'admin_email',
            'admin_full_name',
            'admin_phone',
            'admin_password',
            'admin_password_confirm',
        ]
    
    def validate_gstin(self, value):
        """Check GSTIN uniqueness."""
        if value:
            value = value.upper()
            if Supplier.objects.filter(gstin=value).exists():
                raise serializers.ValidationError("Supplier with this GSTIN already registered.")
        return value
    
    def validate_admin_email(self, value):
        """Check email not already registered."""
        from accounts.models import User
        value = value.lower()
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("User with this email already exists.")
        return value
    
    def validate_admin_password(self, value):
        """Validate password strength."""
        from django.contrib.auth.password_validation import validate_password
        from django.core.exceptions import ValidationError as DjangoValidationError
        try:
            validate_password(value)
        except DjangoValidationError as e:
            raise serializers.ValidationError(list(e.messages))
        return value
    
    def validate(self, attrs):
        """Cross-field validation."""
        # Password confirmation
        if attrs.get('admin_password') != attrs.get('admin_password_confirm'):
            raise serializers.ValidationError({'admin_password_confirm': "Passwords do not match."})
        
        # Uppercase tax IDs
        if attrs.get('gstin'):
            attrs['gstin'] = attrs['gstin'].upper()
        if attrs.get('pan'):
            attrs['pan'] = attrs['pan'].upper()
        if attrs.get('cin'):
            attrs['cin'] = attrs['cin'].upper()
        
        # Validate PAN matches GSTIN
        gstin = attrs.get('gstin')
        pan = attrs.get('pan')
        if gstin and pan:
            gstin_pan = gstin[2:12]
            if gstin_pan != pan:
                raise serializers.ValidationError({'pan': f'PAN does not match GSTIN. Expected: {gstin_pan}'})
        
        return attrs
    
    def create(self, validated_data):
        """Create supplier and admin user."""
        from accounts.models import User
        from django.utils.text import slugify
        
        # Extract admin user data
        admin_email = validated_data.pop('admin_email')
        admin_full_name = validated_data.pop('admin_full_name')
        admin_phone = validated_data.pop('admin_phone', None)
        admin_password = validated_data.pop('admin_password')
        validated_data.pop('admin_password_confirm')
        
        # Generate slug
        base_slug = slugify(validated_data['business_name'])
        slug = base_slug
        counter = 1
        while Supplier.objects.filter(slug=slug).exists():
            slug = f"{base_slug}-{counter}"
            counter += 1
        validated_data['slug'] = slug
        
        # Set initial onboarding status
        validated_data['onboarding_status'] = Supplier.OnboardingStatus.REGISTRATION_COMPLETED
        
        # Create supplier
        supplier = Supplier.objects.create(**validated_data)
        
        # Create admin user
        user = User.objects.create_user(
            email=admin_email,
            password=admin_password,
            full_name=admin_full_name,
            phone=admin_phone,
            supplier=supplier,
            role=User.Role.SUPPLIER_ADMIN,
            is_email_verified=False,
        )
        
        # Store user for response
        self._admin_user = user
        
        return supplier
    
    def to_representation(self, instance):
        """Include admin user in response."""
        from accounts.serializers import UserProfileSerializer
        data = SupplierDetailSerializer(instance).data
        data['admin_user'] = UserProfileSerializer(self._admin_user).data
        return data


class SupplierProfileUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating supplier profile.
    
    Suppliers can update their own profile info.
    Tax IDs require re-verification after change.
    """
    class Meta:
        model = Supplier
        fields = [
            'business_name',
            'contact_person_name',
            'contact_email',
            'contact_phone',
            'registered_address',
            'warehouse_addresses',
            'category_expertise',
            'branding_methods',
            'packaging_capabilities',
            'max_monthly_capacity',
            'standard_lead_time_days',
            'logistics_capability',
        ]
    
    def update(self, instance, validated_data):
        """Update supplier and track changes."""
        # Track if critical fields changed (might need re-verification)
        critical_fields = ['business_name', 'registered_address']
        critical_changed = any(
            field in validated_data and 
            getattr(instance, field) != validated_data[field]
            for field in critical_fields
        )
        
        instance = super().update(instance, validated_data)
        
        # Note: In production, critical changes might trigger re-verification
        # if critical_changed:
        #     instance.kyc_verified = False
        #     instance.save(update_fields=['kyc_verified'])
        
        return instance


class SupplierKYCUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating KYC documents.
    
    After KYC update, verification flags reset to False.
    Ops must re-verify.
    """
    class Meta:
        model = Supplier
        fields = [
            'gst_certificate',
            'pan_card',
            'cancelled_cheque',
            'msme_certificate',
            'address_proof',
            'authorized_signatory_id',
        ]
    
    def update(self, instance, validated_data):
        """Update KYC docs and reset verification."""
        # Determine which verifications to reset
        reset_gstin = 'gst_certificate' in validated_data
        reset_pan = 'pan_card' in validated_data
        reset_bank = 'cancelled_cheque' in validated_data
        
        instance = super().update(instance, validated_data)
        
        # Reset relevant verification flags
        update_fields = ['updated_at']
        if reset_gstin:
            instance.gstin_verified = False
            update_fields.append('gstin_verified')
        if reset_pan:
            instance.pan_verified = False
            update_fields.append('pan_verified')
        if reset_bank:
            instance.bank_verified = False
            update_fields.append('bank_verified')
        
        # Reset overall KYC flag
        instance.kyc_verified = False
        update_fields.append('kyc_verified')
        
        # Update onboarding status
        if instance.onboarding_status not in [
            Supplier.OnboardingStatus.SUSPENDED,
            Supplier.OnboardingStatus.TERMINATED
        ]:
            instance.onboarding_status = Supplier.OnboardingStatus.KYC_SUBMITTED
            update_fields.append('onboarding_status')
        
        instance.save(update_fields=update_fields)
        return instance


class SupplierBankUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating bank details.
    
    After update, bank_verified resets to False.
    """
    class Meta:
        model = Supplier
        fields = [
            'bank_account_name',
            'bank_account_number',
            'bank_ifsc',
            'bank_name',
            'bank_branch',
        ]
    
    def validate_bank_ifsc(self, value):
        """Validate IFSC format."""
        if value:
            import re
            value = value.upper()
            pattern = r'^[A-Z]{4}0[A-Z0-9]{6}$'
            if not re.match(pattern, value):
                raise serializers.ValidationError("Invalid IFSC format. Expected: ABCD0123456")
        return value
    
    def update(self, instance, validated_data):
        """Update bank details and reset verification."""
        instance = super().update(instance, validated_data)
        
        # Reset bank verification
        instance.bank_verified = False
        instance.save(update_fields=['bank_verified', 'updated_at'])
        
        return instance


class SupplierCapabilitiesUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating supplier capabilities.
    
    Categories, branding methods, capacity, lead times.
    """
    class Meta:
        model = Supplier
        fields = [
            'category_expertise',
            'branding_methods',
            'packaging_capabilities',
            'max_monthly_capacity',
            'standard_lead_time_days',
            'logistics_capability',
        ]


class SupplierVerificationSerializer(serializers.Serializer):
    """
    Serializer for Ops to verify supplier documents.
    """
    gstin_verified = serializers.BooleanField(required=False)
    pan_verified = serializers.BooleanField(required=False)
    bank_verified = serializers.BooleanField(required=False)
    kyc_verified = serializers.BooleanField(required=False)
    catalogue_qc_passed = serializers.BooleanField(required=False)
    contract_signed = serializers.BooleanField(required=False)
    
    notes = serializers.CharField(required=False, allow_blank=True)
    
    def update(self, instance, validated_data):
        """Update verification flags."""
        notes = validated_data.pop('notes', None)
        
        # Update flags
        for field, value in validated_data.items():
            setattr(instance, field, value)
        
        # Add notes
        if notes:
            instance.onboarding_notes = f"{instance.onboarding_notes or ''}\n{notes}".strip()
        
        # Auto-update onboarding status
        instance.update_onboarding_status()
        
        instance.save()
        return instance


class SupplierStatusUpdateSerializer(serializers.Serializer):
    """
    Serializer for Ops to update supplier status.
    """
    action = serializers.ChoiceField(choices=['go_live', 'suspend', 'terminate', 'reactivate'])
    reason = serializers.CharField(required=False, allow_blank=True)
    
    def update(self, instance, validated_data):
        """Perform status action."""
        action = validated_data.get('action')
        reason = validated_data.get('reason')
        
        if action == 'go_live':
            if instance.onboarding_status != Supplier.OnboardingStatus.ONBOARDING_APPROVED:
                raise serializers.ValidationError("Supplier must be in ONBOARDING_APPROVED status to go live.")
            instance.go_live()
        
        elif action == 'suspend':
            instance.suspend(reason)
        
        elif action == 'terminate':
            instance.terminate(reason)
        
        elif action == 'reactivate':
            if instance.onboarding_status == Supplier.OnboardingStatus.TERMINATED:
                raise serializers.ValidationError("Cannot reactivate terminated supplier. Create new registration.")
            instance.onboarding_status = Supplier.OnboardingStatus.ONBOARDING_APPROVED
            instance.is_active = True
            if reason:
                instance.onboarding_notes = f"{instance.onboarding_notes or ''}\n[REACTIVATED] {reason}".strip()
            instance.save()
        
        return instance


class SupplierScoreUpdateSerializer(serializers.Serializer):
    """
    Serializer for updating supplier score and risk rating.
    """
    supplier_score = serializers.DecimalField(max_digits=5, decimal_places=2, min_value=0, max_value=100, required=False)
    risk_rating = serializers.ChoiceField(choices=Supplier.RiskRating.choices, required=False)
    
    def update(self, instance, validated_data):
        """Update scoring."""
        for field, value in validated_data.items():
            setattr(instance, field, value)
        instance.save(update_fields=list(validated_data.keys()) + ['updated_at'])
        return instance


class SupplierAssignReviewerSerializer(serializers.Serializer):
    """
    Serializer for assigning Ops reviewer to supplier.
    """
    ops_reviewer_id = serializers.UUIDField()
    
    def validate_ops_reviewer_id(self, value):
        """Validate reviewer is Ops user."""
        from accounts.models import User
        try:
            user = User.objects.get(pk=value, is_active=True)
            if user.role != User.Role.OPS and not user.is_superuser:
                raise serializers.ValidationError("Reviewer must be an Ops team member.")
        except User.DoesNotExist:
            raise serializers.ValidationError("User not found.")
        return value
    
    def update(self, instance, validated_data):
        """Assign reviewer."""
        instance.ops_reviewer_id = validated_data['ops_reviewer_id']
        instance.save(update_fields=['ops_reviewer_id', 'updated_at'])
        return instance