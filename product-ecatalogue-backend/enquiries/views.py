"""
Enquiries Views
===============

API views for enquiry/quote requests.

Endpoints:
    POST   /api/v1/enquiries/          - Create new enquiry
    GET    /api/v1/enquiries/          - List user's enquiries
    GET    /api/v1/enquiries/{id}/     - Get enquiry detail
    
Admin endpoints:
    GET    /api/v1/enquiries/admin/           - List all enquiries
    PATCH  /api/v1/enquiries/admin/{id}/      - Update enquiry status
"""

from rest_framework import status, generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from django.core.mail import send_mail, EmailMultiAlternatives
from django.template.loader import render_to_string
from django.conf import settings
from django.utils.html import strip_tags

from .models import Enquiry
from .serializers import (
    EnquiryCreateSerializer,
    EnquiryListSerializer,
    EnquiryDetailSerializer,
    EnquiryAdminUpdateSerializer,
)


class IsOpsOrAdmin(permissions.BasePermission):
    """Permission for ops team or admin users."""
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        return request.user.role in ['admin', 'ops'] or request.user.is_staff


class EnquiryCreateView(APIView):
    """
    Create a new enquiry/quote request.
    
    POST /api/v1/enquiries/
    
    Requires authentication.
    Sends email notification to internal team.
    """
    
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        serializer = EnquiryCreateSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )
        
        enquiry = serializer.save()
        
        # Send email notification to internal team
        self._send_enquiry_notification(enquiry)
        
        return Response(
            {
                'message': 'Enquiry submitted successfully. Our team will contact you shortly.',
                'enquiry': EnquiryDetailSerializer(enquiry).data
            },
            status=status.HTTP_201_CREATED
        )
    
    def _send_enquiry_notification(self, enquiry):
        """Send email notification to internal team."""
        try:
            subject = f"[New Enquiry] {enquiry.enquiry_number} - {enquiry.product_title}"
            
            # Build email content
            html_content = self._build_email_html(enquiry)
            text_content = self._build_email_text(enquiry)
            
            # Get recipient emails from settings
            recipient_list = getattr(
                settings, 
                'ENQUIRY_NOTIFICATION_EMAILS', 
                ['sales@gyfton.com']
            )
            
            # Send email
            email = EmailMultiAlternatives(
                subject=subject,
                body=text_content,
                from_email=settings.DEFAULT_FROM_EMAIL,
                to=recipient_list,
                reply_to=[enquiry.contact_email],
            )
            email.attach_alternative(html_content, "text/html")
            email.send(fail_silently=True)
            
        except Exception as e:
            # Log error but don't fail the request
            print(f"Failed to send enquiry notification email: {e}")
    
    def _build_email_html(self, enquiry):
        """Build HTML email content."""
        estimated_total = f"₹{enquiry.estimated_total:,.2f}" if enquiry.estimated_total else "N/A"
        unit_price = f"₹{enquiry.unit_price:,.2f}" if enquiry.unit_price else "N/A"
        
        html = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: #7c3aed; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }}
                .content {{ background: #f9fafb; padding: 20px; border: 1px solid #e5e7eb; }}
                .section {{ background: white; padding: 15px; margin-bottom: 15px; border-radius: 8px; border: 1px solid #e5e7eb; }}
                .section-title {{ font-weight: bold; color: #7c3aed; margin-bottom: 10px; font-size: 14px; text-transform: uppercase; }}
                .row {{ display: flex; margin-bottom: 8px; }}
                .label {{ font-weight: 600; width: 140px; color: #6b7280; }}
                .value {{ flex: 1; }}
                .highlight {{ background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b; }}
                .footer {{ text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }}
                .btn {{ display: inline-block; background: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 15px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1 style="margin: 0;">New Quote Request</h1>
                    <p style="margin: 5px 0 0 0; opacity: 0.9;">{enquiry.enquiry_number}</p>
                </div>
                
                <div class="content">
                    <div class="highlight">
                        <strong>Action Required:</strong> A customer has requested a quote. Please review and contact them.
                    </div>
                    
                    <div class="section">
                        <div class="section-title">📦 Product Details</div>
                        <div class="row">
                            <span class="label">Product:</span>
                            <span class="value">{enquiry.product_title}</span>
                        </div>
                        <div class="row">
                            <span class="label">SKU:</span>
                            <span class="value">{enquiry.product_sku}</span>
                        </div>
                        <div class="row">
                            <span class="label">Quantity:</span>
                            <span class="value"><strong>{enquiry.quantity} units</strong></span>
                        </div>
                        <div class="row">
                            <span class="label">Unit Price:</span>
                            <span class="value">{unit_price}</span>
                        </div>
                        <div class="row">
                            <span class="label">Estimated Total:</span>
                            <span class="value"><strong>{estimated_total}</strong></span>
                        </div>
                    </div>
                    
                    <div class="section">
                        <div class="section-title">👤 Customer Details</div>
                        <div class="row">
                            <span class="label">Name:</span>
                            <span class="value">{enquiry.contact_name}</span>
                        </div>
                        <div class="row">
                            <span class="label">Email:</span>
                            <span class="value"><a href="mailto:{enquiry.contact_email}">{enquiry.contact_email}</a></span>
                        </div>
                        <div class="row">
                            <span class="label">Phone:</span>
                            <span class="value"><a href="tel:{enquiry.contact_phone}">{enquiry.contact_phone}</a></span>
                        </div>
                        <div class="row">
                            <span class="label">Company:</span>
                            <span class="value">{enquiry.company.name if enquiry.company else 'N/A'}</span>
                        </div>
                    </div>
                    
                    {"<div class='section'><div class='section-title'>🎨 Branding Requirements</div><p>" + enquiry.branding_details + "</p></div>" if enquiry.branding_required and enquiry.branding_details else ""}
                    
                    {"<div class='section'><div class='section-title'>📝 Customer Message</div><p>" + enquiry.message + "</p></div>" if enquiry.message else ""}
                    
                    <div class="section">
                        <div class="section-title">📍 Delivery Info</div>
                        <div class="row">
                            <span class="label">Required By:</span>
                            <span class="value">{enquiry.required_by_date.strftime('%B %d, %Y') if enquiry.required_by_date else 'Not specified'}</span>
                        </div>
                        <div class="row">
                            <span class="label">Location:</span>
                            <span class="value">{enquiry.delivery_location or 'Not specified'}</span>
                        </div>
                    </div>
                    
                    <div style="text-align: center;">
                        <a href="mailto:{enquiry.contact_email}?subject=Re: Quote Request {enquiry.enquiry_number}" class="btn">
                            Reply to Customer
                        </a>
                    </div>
                </div>
                
                <div class="footer">
                    <p>This is an automated notification from Gyfton.</p>
                    <p>Enquiry ID: {enquiry.id}</p>
                </div>
            </div>
        </body>
        </html>
        """
        return html
    
    def _build_email_text(self, enquiry):
        """Build plain text email content."""
        estimated_total = f"₹{enquiry.estimated_total:,.2f}" if enquiry.estimated_total else "N/A"
        unit_price = f"₹{enquiry.unit_price:,.2f}" if enquiry.unit_price else "N/A"
        
        text = f"""
NEW QUOTE REQUEST - {enquiry.enquiry_number}
============================================

PRODUCT DETAILS
---------------
Product: {enquiry.product_title}
SKU: {enquiry.product_sku}
Quantity: {enquiry.quantity} units
Unit Price: {unit_price}
Estimated Total: {estimated_total}

CUSTOMER DETAILS
----------------
Name: {enquiry.contact_name}
Email: {enquiry.contact_email}
Phone: {enquiry.contact_phone}
Company: {enquiry.company.name if enquiry.company else 'N/A'}

{"BRANDING REQUIREMENTS" + chr(10) + "-" * 20 + chr(10) + enquiry.branding_details + chr(10) if enquiry.branding_required and enquiry.branding_details else ""}
{"CUSTOMER MESSAGE" + chr(10) + "-" * 16 + chr(10) + enquiry.message + chr(10) if enquiry.message else ""}

DELIVERY INFO
-------------
Required By: {enquiry.required_by_date.strftime('%B %d, %Y') if enquiry.required_by_date else 'Not specified'}
Location: {enquiry.delivery_location or 'Not specified'}

---
This is an automated notification from Gyfton.
Enquiry ID: {enquiry.id}
        """
        return text.strip()


class EnquiryListView(generics.ListAPIView):
    """
    List user's enquiries.
    
    GET /api/v1/enquiries/
    """
    
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = EnquiryListSerializer
    
    def get_queryset(self):
        return Enquiry.objects.filter(
            user=self.request.user
        ).select_related('product', 'company')


class EnquiryDetailView(generics.RetrieveAPIView):
    """
    Get enquiry detail.
    
    GET /api/v1/enquiries/{id}/
    """
    
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = EnquiryDetailSerializer
    
    def get_queryset(self):
        return Enquiry.objects.filter(
            user=self.request.user
        ).select_related('product', 'company', 'converted_order')


# =============================================================================
# ADMIN VIEWS
# =============================================================================

class EnquiryAdminListView(generics.ListAPIView):
    """
    List all enquiries (admin/ops only).
    
    GET /api/v1/enquiries/admin/
    
    Query params:
        - status: Filter by status
        - search: Search by enquiry_number, product_title, contact_name
    """
    
    permission_classes = [IsOpsOrAdmin]
    serializer_class = EnquiryDetailSerializer
    
    def get_queryset(self):
        queryset = Enquiry.objects.all().select_related(
            'product', 'company', 'user', 'converted_order'
        )
        
        # Filter by status
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Search
        search = self.request.query_params.get('search')
        if search:
            from django.db.models import Q
            queryset = queryset.filter(
                Q(enquiry_number__icontains=search) |
                Q(product_title__icontains=search) |
                Q(contact_name__icontains=search) |
                Q(contact_email__icontains=search)
            )
        
        return queryset


class EnquiryAdminUpdateView(generics.UpdateAPIView):
    """
    Update enquiry status (admin/ops only).
    
    PATCH /api/v1/enquiries/admin/{id}/
    """
    
    permission_classes = [IsOpsOrAdmin]
    serializer_class = EnquiryAdminUpdateSerializer
    queryset = Enquiry.objects.all()
    
    def perform_update(self, serializer):
        # Track status changes
        old_status = self.get_object().status
        instance = serializer.save()
        new_status = instance.status
        
        # Auto-update timestamps based on status
        if old_status != new_status:
            if new_status == Enquiry.Status.CONTACTED:
                instance.mark_as_contacted()
            elif new_status == Enquiry.Status.QUOTED:
                instance.mark_as_quoted()