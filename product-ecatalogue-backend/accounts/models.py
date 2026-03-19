import re
import uuid
from django.db import models
from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.core.validators import RegexValidator
from django.core.exceptions import ValidationError



def validate_gstin(value):
    """
    Validate Indian GSTIN format.
    
    GSTIN Format: 22AAAAA0000A1Z5
    - 2 digits: State code (01-37)
    - 10 characters: PAN number
    - 1 digit: Entity number
    - 1 character: Z (default)
    - 1 character: Checksum
    
    Total: 15 characters
    """
    if value:
        pattern = r'^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$'
        if not re.match(pattern, value.upper()):
            raise ValidationError(
                'Invalid GSTIN format. Expected format: 22AAAAA0000A1Z5'
            )


def validate_pan(value):
    """
    Validate Indian PAN format.
    
    PAN Format: AAAAA0000A
    - 5 letters
    - 4 digits
    - 1 letter
    
    Total: 10 characters
    """
    if value:
        pattern = r'^[A-Z]{5}[0-9]{4}[A-Z]{1}$'
        if not re.match(pattern, value.upper()):
            raise ValidationError(
                'Invalid PAN format. Expected format: AAAAA0000A'
            )


phone_validator = RegexValidator(
    regex=r'^\+?[1-9]\d{9,14}$',
    message="Phone number must be 10-15 digits, optionally starting with +"
)


class TimeStampedModel(models.Model):

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class Company(TimeStampedModel):
    
    class CompanyType(models.TextChoices):
        BUYER = 'buyer', 'Buyer'
        SUPPLIER = 'supplier', 'Supplier'
        PARTNER = 'partner' 'Partner'

    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        ACTIVE = 'active', 'Active'
        SUSPENDED = 'suspended', 'Suspended'
        CHURNED = 'churned', 'Churned'
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    company_type = models.CharField(max_length=20, choices=CompanyType.choices, default=CompanyType.BUYER)
    gstin = models.CharField(max_length=15, null=True, blank=True, unique=True, validators=[validate_gstin], help_text="GST Identification Number (15 characters). Required for GST invoicing.")
    pan = models.CharField(max_length=10, null=True, blank=True, validators=[validate_pan], help_text="Permanent Account Number (10 characters)")
    billing_address = models.JSONField(null=True, blank=True, help_text="""
        Billing address as JSON. Example:
        {
            "line1": "123 Business Park",
            "line2": "Tower A, Floor 5",
            "city": "Mumbai",
            "state": "Maharashtra",
            "state_code": "27",
            "pincode": "400001",
            "country": "India"
        }
        """)
    shipping_address = models.JSONField(null=True, blank=True, help_text="Default shipping address. Same structure as billing address")
    website = models.URLField(max_length=255, null=True, blank=True)
    timezone = models.CharField(max_length=50, default='Asia/Kolkata', help_text="Timezone for date/time display. Example: 'Asia/Kolkata'")
    currency = models.CharField(max_length=3, default='INR', help_text="Default currency code (ISO 4217). Example: INR, USD")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    is_verified = models.BooleanField(default=False)
    industry = models.CharField(max_length=100, null=True, blank=True, help_text="Industry sector. Example: IT Services, Manufacturing, Healthcare")
    employee_count = models.CharField(max_length=50, null=True, blank=True, help_text="Employee count range. Example: 1-50, 51-200, 201-500, 500+")
    class Meta:
        db_table = 'accounts_company'
        verbose_name_plural = 'companies'
        indexes = [
            models.Index(fields=['status']),
            models.Index(fields=['company_type']),
            models.Index(fields=['is_verified']),
        ]
        # constraints = [
        #     # GSTIN uniqueness handled by unique=True on field
        #     # Additional constraint for case-insensitive uniqueness if needed
        # ]

    def __str__(self):
        return f"{self.name} ({self.get_company_type_display()})"
    
    @property
    def is_active(self):
        return self.status == self.Status.ACTIVE
    
    @property
    def can_place_orders(self):
        """Check if company can place orders."""
        return self.is_active and self.company_type == self.CompanyType.BUYER
    
    def clean(self):
        """Model-level validation."""
        if self.gstin:
            self.gstin = self.gstin.upper()
        if self.pan:
            self.pan = self.pan.upper()  


class UserManager(BaseUserManager):
    """
    Custom manager for User model.
    
    Required because we're using email as the primary identifier
    instead of username.
    """
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('Email address is required')
        
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)

        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()

        user.save(using=self._db)
        return user
    
    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('is_email_verified', True)

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True')
        
        return self.create_user(email, password, **extra_fields)


class User(AbstractUser, TimeStampedModel):

    class Role(models.TextChoices):
        REQUESTER = 'requester', 'Requester'
        # Entry-level role:
        # - Browse catalogue, create gift requests
        # - View own order history
        # - Cannot approve or manage budgets
        
        APPROVER = 'approver', 'Approver'
        # Mid-level role:
        # - All Requester permissions
        # - Approve/reject requests (within approval limits)
        # - View team requests
        
        PROGRAM_OWNER = 'program_owner', 'Program Owner'
        # Manager role:
        # - All Approver permissions
        # - Create/manage gifting programs
        # - Set budgets, view reports
        # - Manage team members
        
        ADMIN = 'admin', 'Admin'
        # Full access role:
        # - All permissions
        # - Manage company settings
        # - Add/remove users
        # - Billing and invoices

        SUPPLIER_ADMIN = 'supplier_admin', 'Supplier Admin'
        # Supplier portal role:
        # - Manage supplier's product catalogue
        # - Accept/reject orders
        # - Update production status
        # - Upload proofs and QC images
        # - Manage inventory
        # - Request payouts
        
        OPS = 'ops', 'Operations'
        # Platform operations role:
        # - Review supplier onboarding
        # - QC catalogue submissions
        # - Handle disputes
        # - Monitor supplier performance
    
    class AuthProvider(models.TextChoices):
        """
        Authentication method used by user.
        """
        LOCAL = 'local', 'Local (Email/Password)'
        # Traditional email/password authentication
        
        GOOGLE = 'google', 'Google SSO'
        # Google Workspace SSO
        
        MICROSOFT = 'microsoft', 'Microsoft SSO'
        # Microsoft 365 / Azure AD SSO
        
        SAML = 'saml', 'SAML SSO'
        # Enterprise SAML integration
        
        OIDC = 'oidc', 'OpenID Connect'
        # Generic OIDC provider

    username = None
    email = models.EmailField('email address', max_length=255, unique=True)

    first_name = None
    last_name = None
    full_name = models.CharField(max_length=255, help_text="User's full name")

    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='users', null=True, blank=True, help_text="Company this user belongs to")

    supplier = models.ForeignKey('suppliers.Supplier', on_delete=models.CASCADE, related_name='users', null=True, blank=True, help_text="Supplier this user belongs to (for supplier_admin role)")

    phone = models.CharField(max_length=20, null=True, blank=True, validators=[phone_validator], help_text="Phone number with country code. Example: +919876543210")
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.REQUESTER)
    scopes = models.JSONField(default=list, blank=True, help_text="""
        Granular permission scopes as JSON array. Example:
        ["catalogue:read", "orders:create", "orders:approve:5000", "reports:view"]
        
        Format: "resource:action" or "resource:action:limit"
        """)
    auth_provider = models.CharField(max_length=20, choices=AuthProvider.choices, default=AuthProvider.LOCAL)
    two_factors_enabled = models.BooleanField(default=False)
    last_login_ip = models.GenericIPAddressField(null=True, blank=True)
    is_email_verified = models.BooleanField(default=False)
    designation = models.CharField(max_length=100, null=True, blank=True, help_text="Job title. Example: HR Manager, Procurement Head")
    department = models.CharField(max_length=100, null=True, blank=True, help_text="Department. Example: Human Resources, Marketing")
    profile_picture = models.ImageField(upload_to='profiles/%Y/%m/', null=True, blank=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['full_name']

    class Meta:
        db_table = 'accounts_user'

        indexes = [
            models.Index(fields=['company', 'email']),
            # Fast lookup by company + email (login flow)
            
            models.Index(fields=['company', 'role']),
            # Fast filtering by role within company
            
            models.Index(fields=['role']),
            # Filter users by role across platform
            
            models.Index(fields=['auth_provider']),
            # Filter by auth type (SSO migrations, etc.)
        ]
    
    def __str__(self):
        if self.company:
            return f"{self.full_name} ({self.email}) - {self.company.name}"
        return f"{self.full_name} ({self.email})"
    
    def get_full_name(self):
        return self.full_name
    
    def get_short_name(self):
        return self.full_name.split()[0] if self.full_name else self.email
    
    @property
    def is_company_admin(self):
        return self.role == self.Role.ADMIN
    
    @property
    def is_supplier_user(self):
        """Check if user is a supplier admin."""
        return self.role == self.Role.SUPPLIER_ADMIN and self.supplier is not None
    
    @property
    def is_ops_user(self):
        """Check if user is operations team member."""
        return self.role == self.Role.OPS
    
    @property
    def can_approve_orders(self):
        return self.role in [self.Role.APPROVER, self.Role.PROGRAM_OWNER, self.Role.ADMIN]
    
    @property
    def can_manage_catalogue(self):
        """Check if user can manage product catalogue (supplier admin)."""
        return self.is_supplier_user and self.supplier.can_receive_orders
    
    def has_scope(self, scope):
        if not self.scopes:
            return False
        return scope in self.scopes
    
    def clean(self):
        super().clean()

        if self.email:
            self.email = self.email.lower()
        
        if self.role == self.Role.SUPPLIER_ADMIN and not self.supplier:
            raise ValidationError({
                'supplier': 'Supplier admin role requires a linked supplier.'
            })
        
        if self.supplier and self.role != self.Role.SUPPLIER_ADMIN:
            raise ValidationError({
                'role': 'Users linked to a supplier must have supplier_admin role.'
            })
