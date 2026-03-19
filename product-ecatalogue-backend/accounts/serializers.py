from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from .models import Company, User



class CompanyListSerializer(serializers.ModelSerializer):
    """
    Lightweight Company serializer for list views.
    
    Use cases:
    - Company dropdowns
    - Search results
    - Admin listings
    """
    user_count = serializers.SerializerMethodField()
    company_type_display = serializers.CharField(source='get_company_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Company
        fields = [
            'id',
            'name',
            'company_type',
            'company_type_display',
            'status',
            'status_display',
            'is_verified',
            'industry',
            'user_count',
            'created_at',
        ]
    
    def get_user_count(self, obj):
        return obj.users.filter(is_active=True).count()


class CompanyDetailSerializer(serializers.ModelSerializer):
    """
    Full Company serializer for detail views.
    
    Use cases:
    - Company profile page
    - Company settings
    - Admin detail view
    """
    company_type_display = serializers.CharField(source='get_company_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    is_active = serializers.ReadOnlyField()
    can_place_orders = serializers.ReadOnlyField()
    
    class Meta:
        model = Company
        fields = [
            'id',
            'name',
            'company_type',
            'company_type_display',
            
            # Tax & Legal
            'gstin',
            'pan',
            
            # Address
            'billing_address',
            'shipping_address',
            'website',
            
            # Settings
            'timezone',
            'currency',
            
            # Status
            'status',
            'status_display',
            'is_verified',
            'is_active',
            'can_place_orders',
            
            # Additional
            'industry',
            'employee_count',
            
            # Timestamps
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'status',
            'is_verified',
            'created_at',
            'updated_at',
        ]
    
    def validate_gstin(self, value):
        """Validate GSTIN uniqueness."""
        if value:
            value = value.upper()
            queryset = Company.objects.filter(gstin=value)
            if self.instance:
                queryset = queryset.exclude(pk=self.instance.pk)
            if queryset.exists():
                raise serializers.ValidationError("Company with this GSTIN already exists.")
        return value


class CompanyRegistrationSerializer(serializers.ModelSerializer):
    """
    Serializer for company registration.
    
    Creates company + first admin user in single transaction.
    
    Flow:
    1. Validate company data
    2. Validate admin user data
    3. Create company
    4. Create admin user linked to company
    5. Return both
    """
    # Admin user fields (write only)
    admin_email = serializers.EmailField(write_only=True)
    admin_full_name = serializers.CharField(max_length=255, write_only=True)
    admin_phone = serializers.CharField(max_length=20, required=False, allow_blank=True, write_only=True)
    admin_password = serializers.CharField(write_only=True, style={'input_type': 'password'}, min_length=8)
    admin_password_confirm = serializers.CharField(write_only=True, style={'input_type': 'password'})
    
    class Meta:
        model = Company
        fields = [
            # Company fields
            'name',
            'company_type',
            'gstin',
            'pan',
            'billing_address',
            'industry',
            'employee_count',
            
            # Admin user fields
            'admin_email',
            'admin_full_name',
            'admin_phone',
            'admin_password',
            'admin_password_confirm',
        ]
    
    def validate_admin_email(self, value):
        """Check email is not already registered."""
        value = value.lower()
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("User with this email already exists.")
        return value
    
    def validate_admin_password(self, value):
        """Validate password strength."""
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
        
        # GSTIN format validation handled by model
        if attrs.get('gstin'):
            attrs['gstin'] = attrs['gstin'].upper()
        if attrs.get('pan'):
            attrs['pan'] = attrs['pan'].upper()
        
        return attrs
    
    def create(self, validated_data):
        """Create company and admin user."""
        # Extract admin user data
        admin_email = validated_data.pop('admin_email')
        admin_full_name = validated_data.pop('admin_full_name')
        admin_phone = validated_data.pop('admin_phone', None)
        admin_password = validated_data.pop('admin_password')
        validated_data.pop('admin_password_confirm')
        
        # Create company
        company = Company.objects.create(**validated_data)
        
        # Create admin user
        user = User.objects.create_user(
            email=admin_email,
            password=admin_password,
            full_name=admin_full_name,
            phone=admin_phone,
            company=company,
            role=User.Role.ADMIN,
            is_email_verified=False,  # Require email verification
        )
        
        # Store user for response
        self._admin_user = user
        
        return company
    
    def to_representation(self, instance):
        """Include admin user in response."""
        data = CompanyDetailSerializer(instance).data
        data['admin_user'] = UserProfileSerializer(self._admin_user).data
        return data


class UserListSerializer(serializers.ModelSerializer):
    """
    Lightweight User serializer for list views.
    
    Use cases:
    - Team member lists
    - User search
    - Assignment dropdowns
    """
    role_display = serializers.CharField(source='get_role_display', read_only=True)
    company_name = serializers.CharField(source='company.name', read_only=True, default=None)
    
    class Meta:
        model = User
        fields = [
            'id',
            'email',
            'full_name',
            'role',
            'role_display',
            'company',
            'company_name',
            'is_active',
            'is_email_verified',
            'last_login',
        ]


class UserProfileSerializer(serializers.ModelSerializer):
    """
    Full User serializer for profile views.
    
    Use cases:
    - User profile page
    - Account settings
    - User detail in admin
    """
    role_display = serializers.CharField(source='get_role_display', read_only=True)
    auth_provider_display = serializers.CharField(source='get_auth_provider_display', read_only=True)
    company_name = serializers.CharField(source='company.name', read_only=True, default=None)
    supplier_name = serializers.CharField(source='supplier.business_name', read_only=True, default=None)
    
    # Computed properties
    is_company_admin = serializers.ReadOnlyField()
    is_supplier_user = serializers.ReadOnlyField()
    is_ops_user = serializers.ReadOnlyField()
    can_approve_orders = serializers.ReadOnlyField()
    
    class Meta:
        model = User
        fields = [
            'id',
            'email',
            'full_name',
            'phone',
            
            # Company/Supplier
            'company',
            'company_name',
            'supplier',
            'supplier_name',
            
            # Role & Permissions
            'role',
            'role_display',
            'scopes',
            'is_company_admin',
            'is_supplier_user',
            'is_ops_user',
            'can_approve_orders',
            
            # Profile
            'designation',
            'department',
            'profile_picture',
            
            # Auth
            'auth_provider',
            'auth_provider_display',
            'two_factors_enabled',
            'is_email_verified',
            
            # Status
            'is_active',
            'last_login',
            
            # Timestamps
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'email',  # Email change requires verification flow
            'company',
            'supplier',
            'role',  # Role change by admin only
            'scopes',
            'auth_provider',
            'is_email_verified',
            'is_active',
            'last_login',
            'created_at',
            'updated_at',
        ]


class UserProfileUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating user profile.
    
    Limited fields - sensitive fields require separate endpoints.
    """
    class Meta:
        model = User
        fields = [
            'full_name',
            'phone',
            'designation',
            'department',
            'profile_picture',
        ]
    
    def validate_phone(self, value):
        """Validate phone format."""
        if value:
            import re
            pattern = r'^\+?[1-9]\d{9,14}$'
            if not re.match(pattern, value):
                raise serializers.ValidationError("Invalid phone format. Use: +919876543210")
        return value


class UserRegistrationSerializer(serializers.ModelSerializer):
    """
    Serializer for user registration (invite flow).
    
    Used when adding users to existing company.
    Admin invites user → User completes registration.
    """
    password = serializers.CharField(write_only=True, style={'input_type': 'password'}, min_length=8)
    password_confirm = serializers.CharField(write_only=True, style={'input_type': 'password'})
    
    class Meta:
        model = User
        fields = [
            'email',
            'full_name',
            'phone',
            'password',
            'password_confirm',
            'designation',
            'department',
        ]
    
    def validate_email(self, value):
        """Check email uniqueness within company."""
        value = value.lower()
        company = self.context.get('company')
        
        if company:
            if User.objects.filter(company=company, email=value).exists():
                raise serializers.ValidationError("User with this email already exists in your company.")
        else:
            if User.objects.filter(email=value).exists():
                raise serializers.ValidationError("User with this email already exists.")
        return value
    
    def validate_password(self, value):
        """Validate password strength."""
        try:
            validate_password(value)
        except DjangoValidationError as e:
            raise serializers.ValidationError(list(e.messages))
        return value
    
    def validate(self, attrs):
        """Password confirmation check."""
        if attrs.get('password') != attrs.get('password_confirm'):
            raise serializers.ValidationError({'password_confirm': "Passwords do not match."})
        return attrs
    
    def create(self, validated_data):
        """Create user with company and role from context."""
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        
        company = self.context.get('company')
        role = self.context.get('role', User.Role.REQUESTER)
        
        user = User.objects.create_user(
            password=password,
            company=company,
            role=role,
            is_email_verified=False,
            **validated_data
        )
        return user


class LoginSerializer(serializers.Serializer):
    """
    Serializer for user login.
    
    Validates credentials and returns user if valid.
    """
    
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, style={'input_type': 'password'})
    
    def validate_email(self, value):
        return value.lower()
    
    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')
        
        if email and password:
            # Authenticate user
            user = authenticate(
                request=self.context.get('request'),
                username=email,  # USERNAME_FIELD is email
                password=password
            )
            
            if not user:
                raise serializers.ValidationError("Invalid email or password.", code='authentication')
            
            if not user.is_active:
                raise serializers.ValidationError("Account is disabled. Please contact support.", code='authentication')
            
            # Check company status for non-ops/superusers
            if user.company and not user.is_superuser and not user.is_ops_user:
                if not user.company.is_active:
                    raise serializers.ValidationError("Your company account is not active. Please contact support.", code='authentication')
            
            attrs['user'] = user
        else:
            raise serializers.ValidationError("Email and password are required.", code='authentication')
        
        return attrs


class PasswordChangeSerializer(serializers.Serializer):
    """
    Serializer for password change (authenticated user).
    """
    current_password = serializers.CharField(write_only=True, style={'input_type': 'password'})
    new_password = serializers.CharField(write_only=True, style={'input_type': 'password'}, min_length=8)
    new_password_confirm = serializers.CharField(write_only=True, style={'input_type': 'password'})
    
    def validate_current_password(self, value):
        """Verify current password is correct."""
        user = self.context.get('request').user
        if not user.check_password(value):
            raise serializers.ValidationError("Current password is incorrect.")
        return value
    
    def validate_new_password(self, value):
        """Validate new password strength."""
        try:
            validate_password(value)
        except DjangoValidationError as e:
            raise serializers.ValidationError(list(e.messages))
        return value
    
    def validate(self, attrs):
        """Check new password confirmation."""
        if attrs.get('new_password') != attrs.get('new_password_confirm'):
            raise serializers.ValidationError({'new_password_confirm': "Passwords do not match."})
        return attrs
    
    def save(self):
        """Update user password."""
        user = self.context.get('request').user
        user.set_password(self.validated_data['new_password'])
        user.save(update_fields=['password', 'updated_at'])
        return user


class PasswordResetRequestSerializer(serializers.Serializer):
    """
    Serializer for password reset request.
    
    Sends reset email if user exists (doesn't reveal if email exists).
    """
    email = serializers.EmailField()
    
    def validate_email(self, value):
        return value.lower()


class PasswordResetConfirmSerializer(serializers.Serializer):
    """
    Serializer for password reset confirmation.
    
    Validates token and sets new password.
    """
    token = serializers.CharField()
    new_password = serializers.CharField(write_only=True, style={'input_type': 'password'}, min_length=8)
    new_password_confirm = serializers.CharField(write_only=True, style={'input_type': 'password'})
    
    def validate_new_password(self, value):
        """Validate password strength."""
        try:
            validate_password(value)
        except DjangoValidationError as e:
            raise serializers.ValidationError(list(e.messages))
        return value
    
    def validate(self, attrs):
        """Check password confirmation."""
        if attrs.get('new_password') != attrs.get('new_password_confirm'):
            raise serializers.ValidationError({'new_password_confirm': "Passwords do not match."})
        return attrs


class EmailVerificationSerializer(serializers.Serializer):
    """
    Serializer for email verification.
    """
    token = serializers.CharField()


class TokenRefreshSerializer(serializers.Serializer):
    """
    Serializer for refreshing JWT tokens.
    """
    refresh_token = serializers.CharField()


class UserInviteSerializer(serializers.Serializer):
    """
    Serializer for inviting users to company.
    
    Admin invites user by email → User receives invite email.
    """
    email = serializers.EmailField()
    full_name = serializers.CharField(max_length=255)
    role = serializers.ChoiceField(
        choices=[
            (User.Role.REQUESTER, 'Requester'),
            (User.Role.APPROVER, 'Approver'),
            (User.Role.PROGRAM_OWNER, 'Program Owner'),
            (User.Role.ADMIN, 'Admin'),
        ]
    )
    designation = serializers.CharField(max_length=100, required=False, allow_blank=True)
    department = serializers.CharField(max_length=100, required=False, allow_blank=True)
    
    def validate_email(self, value):
        """Check email doesn't exist in company."""
        value = value.lower()
        company = self.context.get('company')
        
        if User.objects.filter(company=company, email=value).exists():
            raise serializers.ValidationError("User with this email already exists in your company.")
        return value


class UserRoleUpdateSerializer(serializers.Serializer):
    """
    Serializer for updating user role (admin only).
    """
    role = serializers.ChoiceField(
        choices=[
            (User.Role.REQUESTER, 'Requester'),
            (User.Role.APPROVER, 'Approver'),
            (User.Role.PROGRAM_OWNER, 'Program Owner'),
            (User.Role.ADMIN, 'Admin'),
        ]
    )
    scopes = serializers.ListField(child=serializers.CharField(), required=False)
    
    def validate(self, attrs):
        """Prevent demoting last admin."""
        user = self.context.get('user')
        company = user.company
        new_role = attrs.get('role')
        
        if user.role == User.Role.ADMIN and new_role != User.Role.ADMIN:
            # Check if this is the last admin
            admin_count = User.objects.filter(
                company=company,
                role=User.Role.ADMIN,
                is_active=True
            ).count()
            
            if admin_count <= 1:
                raise serializers.ValidationError({'role': "Cannot demote the last admin. Promote another user first."})
        
        return attrs