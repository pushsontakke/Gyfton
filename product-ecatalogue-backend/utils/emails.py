"""
Orders Email Utilities
======================

Email notification functions for orders.

MVP: Sends email to backend team when order is placed.
"""

from django.core.mail import send_mail, EmailMultiAlternatives
from django.template.loader import render_to_string
from django.conf import settings
from django.utils import timezone


def send_order_notification(order):
    """
    Send order notification email to backend team.
    
    Called after successful checkout.
    
    Args:
        order: Order instance
    
    Returns:
        bool: True if email sent successfully
    """
    
    # Recipients - configure in settings
    recipient_list = getattr(
        settings, 
        'ORDER_NOTIFICATION_EMAILS', 
        ['orders@yourdomain.com']  # Default fallback
    )
    
    subject = f"New Order: {order.order_number} from {order.company.name}"
    
    # Build email content
    context = {
        'order': order,
        'lines': order.lines.all(),
        'company': order.company,
        'user': order.user,
    }
    
    # Plain text version
    text_content = _build_text_email(order)
    
    # HTML version (optional - use if you have templates)
    # html_content = render_to_string('orders/email/order_notification.html', context)
    
    try:
        send_mail(
            subject=subject,
            message=text_content,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=recipient_list,
            fail_silently=False,
        )
        
        # Update order with notification timestamp
        order.notification_sent_at = timezone.now()
        order.save(update_fields=['notification_sent_at'])
        
        return True
        
    except Exception as e:
        # Log error but don't fail the order
        print(f"Failed to send order notification email: {e}")
        return False


def _build_text_email(order):
    """
    Build plain text email content for order notification.
    """
    
    lines_text = ""
    for line in order.lines.all():
        lines_text += f"""
    - {line.product_title} (SKU: {line.product_sku})
      Quantity: {line.quantity}
      Unit Price: {order.currency} {line.unit_price}
      Branding Cost: {order.currency} {line.branding_cost}
      Packaging: {line.packaging_option or 'Standard'}
      Line Total: {order.currency} {line.line_total}
      Special Instructions: {line.special_instructions or 'None'}
"""
    
    branding_info = ""
    for line in order.lines.all():
        if line.branding_details:
            branding_info += f"""
    {line.product_title}:
      Method: {line.branding_details.get('method', 'N/A')}
      Position: {line.branding_details.get('position', 'N/A')}
      Colors: {line.branding_details.get('colors', 'N/A')}
      Notes: {line.branding_details.get('notes', 'N/A')}
"""
    
    shipping_addr = order.shipping_address
    shipping_text = f"""
    {shipping_addr.get('name', '')}
    {shipping_addr.get('line1', '')}
    {shipping_addr.get('line2', '')}
    {shipping_addr.get('city', '')}, {shipping_addr.get('state', '')} {shipping_addr.get('pincode', '')}
    {shipping_addr.get('country', 'India')}
    Phone: {shipping_addr.get('phone', '')}
"""
    
    email_content = f"""
================================================================================
NEW ORDER RECEIVED
================================================================================

Order Number: {order.order_number}
Order Date: {order.created_at.strftime('%Y-%m-%d %H:%M:%S')}

--------------------------------------------------------------------------------
BUYER INFORMATION
--------------------------------------------------------------------------------

Company: {order.company.name}
GSTIN: {order.company.gstin or 'Not provided'}

Contact Person: {order.contact_name}
Email: {order.contact_email}
Phone: {order.contact_phone}

Placed By: {order.user.full_name} ({order.user.email})

--------------------------------------------------------------------------------
ORDER ITEMS
--------------------------------------------------------------------------------
{lines_text}

--------------------------------------------------------------------------------
BRANDING DETAILS
--------------------------------------------------------------------------------
{branding_info if branding_info else '    No branding requested'}

--------------------------------------------------------------------------------
SHIPPING ADDRESS
--------------------------------------------------------------------------------
{shipping_text}

--------------------------------------------------------------------------------
ORDER SUMMARY
--------------------------------------------------------------------------------

    Subtotal: {order.currency} {order.subtotal}
    Tax: {order.currency} {order.tax_amount}
    Shipping: {order.currency} {order.shipping_amount}
    Discount: {order.currency} {order.discount_amount}
    ---------------------------------
    TOTAL: {order.currency} {order.total_amount}

--------------------------------------------------------------------------------
CUSTOMER NOTES
--------------------------------------------------------------------------------

{order.customer_notes or 'No notes provided'}

================================================================================
ACTION REQUIRED: Please contact the buyer to confirm this order.
================================================================================
"""
    
    return email_content


def send_order_confirmation_to_buyer(order):
    """
    Send order confirmation email to buyer.
    
    Called after order is confirmed by backend team.
    
    Args:
        order: Order instance
    
    Returns:
        bool: True if email sent successfully
    """
    
    subject = f"Order Confirmed: {order.order_number}"
    
    text_content = f"""
Dear {order.contact_name},

Thank you for your order!

Your order {order.order_number} has been confirmed and is being processed.

Order Summary:
- Total Items: {order.total_quantity}
- Order Total: {order.currency} {order.total_amount}

Our team will contact you shortly with further details about delivery timeline.

If you have any questions, please reply to this email.

Best regards,
The Gyfton Team
"""
    
    try:
        send_mail(
            subject=subject,
            message=text_content,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[order.contact_email],
            fail_silently=False,
        )
        return True
        
    except Exception as e:
        print(f"Failed to send order confirmation to buyer: {e}")
        return False


def send_order_status_update(order, old_status, new_status):
    """
    Send order status update email to buyer.
    
    Args:
        order: Order instance
        old_status: Previous status
        new_status: New status
    
    Returns:
        bool: True if email sent successfully
    """
    
    status_messages = {
        'confirmed': 'Your order has been confirmed and is being prepared.',
        'processing': 'Your order is now being processed.',
        'completed': 'Your order has been completed and delivered.',
        'cancelled': 'Your order has been cancelled.',
    }
    
    message = status_messages.get(new_status, f'Your order status has been updated to: {new_status}')
    
    subject = f"Order Update: {order.order_number}"
    
    text_content = f"""
Dear {order.contact_name},

{message}

Order Number: {order.order_number}
New Status: {new_status.title()}

If you have any questions, please contact us.

Best regards,
The Gyfton Team
"""
    
    try:
        send_mail(
            subject=subject,
            message=text_content,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[order.contact_email],
            fail_silently=False,
        )
        return True
        
    except Exception as e:
        print(f"Failed to send order status update: {e}")
        return False