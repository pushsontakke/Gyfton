import uuid
import re
from django.db import models
from django.core.validators import RegexValidator, MinValueValidator, MaxValueValidator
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
    """
    if value:
        pattern = r'^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$'
        if not re.match(pattern, value.upper()):
            raise ValidationError(
                'Invalid GSTIN format. Expected format: 22AAAAA0000A1Z5'
            )


def validate_pan(value):
    if value:
        pattern = r'^[A-Z]{5}[0-9]{4}[A-Z]{1}$'
        if not re.match(pattern, value.upper()):
            raise ValidationError(
                'Invalid PAN format. Expected format: AAAAA0000A'
            )


def validate_ifsc(value):
    """
    Validate Indian IFSC code format.
    
    IFSC Format: ABCD0123456
    - 4 letters: Bank code
    - 1 digit: 0 (reserved)
    - 6 characters: Branch code
    """
    if value:
        pattern = r'^[A-Z]{4}0[A-Z0-9]{6}$'
        if not re.match(pattern, value.upper()):
            raise ValidationError(
                'Invalid IFSC format. Expected format: ABCD0123456'
            )
        

def validate_cin(value):
    """
    Validate Indian CIN (Corporate Identification Number) format.
    
    CIN Format: U12345AB1234ABC123456
    - 21 characters total
    """
    if value:
        pattern = r'^[A-Z]{1}[0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$'
        if not re.match(pattern, value.upper()):
            raise ValidationError(
                'Invalid CIN format. Expected 21-character Corporate Identification Number.'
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


class Supplier(TimeStampedModel):
    """
    Supplier / Vendor entity.
    
    Represents product providers who:
    - Register with KYC, GST, bank info
    - Upload and maintain product catalogue
    - Confirm/reject orders
    - Provide production timelines
    - Handle kitting, packaging, dispatch
    - Request payments
    
    Supplier performance directly influences:
    - Delivery accuracy
    - Quality consistency
    - Customer satisfaction
    - Repeat buyer rate
    """
    
    class BusinessType(models.TextChoices):
        MANUFACTURER = 'manufacturer', 'Manufacturer'

        DISTRIBUTOR = 'distributor', 'Distributor'

        AGGREGATOR = 'aggregator', 'Aggregator'

    class OnboardingStatus(models.TextChoices):
        REGISTRATION_COMPLETED = 'registration_completed', 'Registration Completed'
        
        KYC_SUBMITTED = 'kyc_submitted', 'KYC Submitted'
        
        KYC_VERIFIED = 'kyc_verified', 'KYC Verified'
        
        CATALOGUE_SUBMITTED = 'catalogue_submitted', 'Catalogue Submitted'
        
        CATALOGUE_QC_DONE = 'catalogue_qc_done', 'Catalogue QC Done'
        
        BANK_VERIFIED = 'bank_verified', 'Bank Verified'
        
        CONTRACT_SIGNED = 'contract_signed', 'Contract Signed'
        
        ONBOARDING_APPROVED = 'onboarding_approved', 'Onboarding Approved'
        
        LIVE = 'live', 'Live'
        
        SUSPENDED = 'suspended', 'Suspended'
        
        TERMINATED = 'terminated', 'Terminated'
    
    class RiskRating(models.TextChoices):
        LOW = 'low', 'Low Risk'
        
        MEDIUM = 'medium', 'Medium Risk'
        
        HIGH = 'high', 'High Risk'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    business_name = models.CharField(max_length=255, help_text="Legal business name as per GST registration")
    slug = models.SlugField(max_length=255, unique=True, help_text="URL-friendly identifier. Example: acme-gifts-pvt-ltd")
    business_type = models.CharField(max_length=20, choices=BusinessType.choices, help_text="Type of supplier business")
    gstin = models.CharField(max_length=15, unique=True, validators=[validate_gstin], help_text="GST Identification Number (15 characters)")
    pan = models.CharField(max_length=10, validators=[validate_pan], help_text="Permanent Account Number (10 characters)")
    cin = models.CharField(max_length=21, null=True, blank=True, validators=[validate_cin], help_text="Corporate Identification Number (for companies)")
    msme_number = models.CharField(max_length=50, null=True, blank=True, help_text="MSME/Udyam Registration Number")
    registered_address = models.JSONField(help_text="""
        Registered business address as JSON. Example:
        {
            "line1": "123 Industrial Area",
            "line2": "Phase 2",
            "city": "Noida",
            "state": "Uttar Pradesh",
            "state_code": "09",
            "pincode": "201301",
            "country": "India"
        }
        """)
    warehouse_addresses = models.JSONField(null=True, blank=True, help_text="""
        Warehouse/dispatch locations as JSON array. Example:
        [
            {
                "name": "Mumbai Warehouse",
                "line1": "456 Logistics Park",
                "city": "Mumbai",
                "state": "Maharashtra",
                "state_code": "27",
                "pincode": "400001",
                "is_primary": true
            }
        ]
        """)
    contact_person_name = models.CharField(max_length=255, help_text="Name of primary contact person")
    contact_email = models.EmailField(max_length=255, help_text="Primary contact email address")
    contact_phone = models.CharField(max_length=20, validators=[phone_validator], help_text="Primary contact phone number")
    category_expertise = models.JSONField(default=list, help_text="""
        Product categories supplied. Example:
        ["Hampers", "Apparel", "Electronics", "Stationery", "Drinkware"]
        """)
    branding_methods = models.JSONField(default=list, help_text="""
        Supported branding/customization methods. Example:
        ["screen_print", "uv_print", "embroidery", "engraving", "digital_print", "heat_transfer"]
        """)
    packaging_capabilities = models.JSONField(default=list, help_text="""
        Packaging options available. Example:
        ["standard", "custom_box", "eco_friendly", "premium", "gift_wrap", "kitting"]
        """)
    max_monthly_capacity = models.PositiveIntegerField(null=True, blank=True, help_text="Maximum units supplier can fulfill per month")
    standard_lead_time_days = models.PositiveIntegerField(null=True, blank=True, help_text="Typical lead time in working days (without branding)")
    logistics_capability = models.JSONField(null=True, blank=True, help_text="""
        Logistics and shipping capabilities. Example:
        {
            "self_ship": true,
            "courier_partners": ["Delhivery", "BlueDart", "DTDC"],
            "pan_india": true,
            "international": false,
            "same_day_available": false,
            "cold_chain": false
        }
        """)
    bank_account_name = models.CharField(max_length=255, null=True, blank=True, help_text="Account holder name (must match business name)")
    bank_account_number = models.CharField(max_length=50, null=True, blank=True, help_text="Bank account number")
    bank_ifsc = models.CharField(max_length=11, null=True, blank=True, validators=[validate_ifsc], help_text="IFSC code (11 characters)")
    bank_name = models.CharField(max_length=255, null=True, blank=True, help_text="Bank name (auto-populated from IFSC)")
    bank_branch = models.CharField(max_length=255, null=True, blank=True, help_text="Branch name (auto-populated from IFSC)")
    gst_certificate = models.FileField(upload_to='suppliers/kyc/%Y/%m/', null=True, blank=True, help_text="GST Registration Certificate (PDF/Image)")
    pan_card = models.FileField(upload_to='suppliers/kyc/%Y/%m/', null=True, blank=True, help_text="PAN Card copy (PDF/Image)")
    cancelled_cheque = models.FileField(upload_to='suppliers/kyc/%Y/%m/', null=True, blank=True, help_text="Cancelled cheque or bank statement (for account verification)")
    msme_certificate = models.FileField(upload_to='suppliers/kyc/%Y/%m/', null=True, blank=True, help_text="MSME/Udyam Registration Certificate (if applicable)")
    address_proof = models.FileField(upload_to='suppliers/kyc/%Y/%m/', null=True, blank=True, help_text="Address proof (utility bill, rent agreement)")
    authorized_signatory_id = models.FileField(upload_to='suppliers/kyc/%Y/%m/', null=True, blank=True, help_text="Aadhaar/ID of authorized signatory")
    gstin_verified = models.BooleanField(default=False, help_text="GSTIN verified via API or manual check")
    pan_verified = models.BooleanField(default=False, help_text="PAN verified and matches GSTIN")
    bank_verified = models.BooleanField(default=False, help_text="Bank account verified (penny drop or document check)")
    kyc_verified = models.BooleanField(default=False, help_text="All KYC documents verified by Ops")
    catalogue_qc_passed = models.BooleanField(default=False, help_text="Initial catalogue QC approved by Ops")
    contract_signed = models.BooleanField(default=False, help_text="Supplier agreement/contract executed")
    onboarding_status = models.CharField(max_length=30, choices=OnboardingStatus.choices, default=OnboardingStatus.REGISTRATION_COMPLETED)
    onboarding_notes = models.TextField(null=True, blank=True, help_text="Internal notes about onboarding progress or issues")
    ops_reviewer_id = models.UUIDField(null=True, blank=True, help_text="Ops team member assigned to review this supplier")
    supplier_score = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True, validators=[MinValueValidator(0), MaxValueValidator(100)], help_text="Performance score (0-100) based on delivery, quality, responsiveness")
    risk_rating = models.CharField(max_length=10, choices=RiskRating.choices, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    is_live = models.BooleanField(default=False)
    # Live status:
    # - True: Can receive orders
    # - Only set True after onboarding_status = 'live'
    # - Quick filter for order allocation

    class Meta:
        db_table = 'suppliers_supplier'
        verbose_name_plural = 'suppliers'
        
        ordering = ['-created_at']
        
        indexes = [
            models.Index(fields=['gstin']),
            models.Index(fields=['onboarding_status']),
            models.Index(fields=['is_live']),
            models.Index(fields=['is_active']),
            models.Index(fields=['business_type']),
            models.Index(fields=['risk_rating']),
            models.Index(fields=['supplier_score']),
        ]

    def __str__(self):
        return f"{self.business_name} ({self.get_business_type_display()})"
    
    @property
    def can_receive_orders(self):
        """Check if supplier can receive new orders."""
        return (
            self.is_active and 
            self.is_live and 
            self.onboarding_status == self.OnboardingStatus.LIVE
        )
    
    @property
    def is_fully_verified(self):
        """Check if all verifications are complete."""
        return (
            self.gstin_verified and
            self.pan_verified and
            self.bank_verified and
            self.kyc_verified
        )
    
    @property
    def kyc_completion_percentage(self):
        """Calculate KYC document upload completion percentage."""
        required_docs = [
            self.gst_certificate,
            self.pan_card,
            self.cancelled_cheque,
        ]
        optional_docs = [
            self.msme_certificate,
            self.address_proof,
            self.authorized_signatory_id,
        ]
        
        uploaded_required = sum(1 for doc in required_docs if doc)
        uploaded_optional = sum(1 for doc in optional_docs if doc)
        
        percentage = (uploaded_required * 25) + (uploaded_optional * 8.33)
        return min(100, round(percentage, 2))
    
    @property
    def primary_warehouse(self):
        """Get primary warehouse address."""
        if not self.warehouse_addresses:
            return self.registered_address
        
        for warehouse in self.warehouse_addresses:
            if warehouse.get('is_primary'):
                return warehouse
        
        # Return first warehouse if no primary set
        return self.warehouse_addresses[0] if self.warehouse_addresses else self.registered_address
    
    def clean(self):
        if self.gstin:
            self.gstin = self.gstin.upper()
        if self.pan:
            self.pan = self.pan.upper()
        if self.cin:
            self.cin = self.cin.upper()
        if self.bank_ifsc:
            self.bank_ifsc = self.bank_ifsc.upper()
        
        if self.gstin and self.pan:
            gstin_pan = self.gstin[2:12]
            if gstin_pan != self.pan:
                raise ValidationError({
                    'pan': f'PAN ({self.pan}) does not match GSTIN ({self.gstin}). '
                           f'Expected PAN: {gstin_pan}'
                })
    
    def update_onboarding_status(self):
        """
        Automatically update onboarding status based on verification flags.
        
        Call this after updating any verification flag.
        """
        if self.onboarding_status in [self.OnboardingStatus.SUSPENDED, 
                                       self.OnboardingStatus.TERMINATED]:
            return  # Don't auto-update if suspended/terminated
        
        if self.contract_signed and self.catalogue_qc_passed and self.is_fully_verified:
            self.onboarding_status = self.OnboardingStatus.ONBOARDING_APPROVED
        elif self.bank_verified and self.catalogue_qc_passed:
            self.onboarding_status = self.OnboardingStatus.BANK_VERIFIED
        elif self.catalogue_qc_passed:
            self.onboarding_status = self.OnboardingStatus.CATALOGUE_QC_DONE
        elif self.kyc_verified:
            self.onboarding_status = self.OnboardingStatus.KYC_VERIFIED
    
    def go_live(self):
        """
        Set supplier to live status.
        
        Only call after all onboarding checks pass.
        """
        if self.onboarding_status != self.OnboardingStatus.ONBOARDING_APPROVED:
            raise ValidationError(
                'Supplier must be in ONBOARDING_APPROVED status before going live.'
            )
        
        self.onboarding_status = self.OnboardingStatus.LIVE
        self.is_live = True
        self.save(update_fields=['onboarding_status', 'is_live', 'updated_at'])
    
    def suspend(self, reason=None):
        """Suspend supplier (temporary deactivation)."""
        self.onboarding_status = self.OnboardingStatus.SUSPENDED
        self.is_live = False
        if reason:
            self.onboarding_notes = f"{self.onboarding_notes or ''}\n[SUSPENDED] {reason}".strip()
        self.save(update_fields=['onboarding_status', 'is_live', 'onboarding_notes', 'updated_at'])
    
    def terminate(self, reason=None):
        """Permanently terminate supplier."""
        self.onboarding_status = self.OnboardingStatus.TERMINATED
        self.is_live = False
        self.is_active = False
        if reason:
            self.onboarding_notes = f"{self.onboarding_notes or ''}\n[TERMINATED] {reason}".strip()
        self.save(update_fields=['onboarding_status', 'is_live', 'is_active', 'onboarding_notes', 'updated_at'])
