"""
Orders Views
============

API views for order management.

MVP Endpoints:
    Checkout:
        POST /orders/checkout/         → Create order from cart (sends email)
    
    Order History:
        GET  /orders/                  → List user's orders
        GET  /orders/{id}/             → Order detail
        POST /orders/{id}/cancel/      → Cancel order (if allowed)
    
    Admin/Backend:
        GET  /orders/admin/            → List all orders (ops/admin)
        PATCH /orders/{id}/update/     → Update order status/amounts
"""

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.pagination import PageNumberPagination
from django.db import transaction
from django.db.models import Q

from .models import Order, OrderLine
from .serializers import *
from utils.emails import send_order_notification, send_order_status_update


class StandardResultsPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


# CHECKOUT

class CheckoutView(APIView):
    """
    Checkout endpoint - creates order from cart.
    
    POST /orders/checkout/
    
    Request Body:
        {
            "contact_name": "John Doe",
            "contact_email": "john@acme.com",
            "contact_phone": "+919876543210",
            "shipping_address": {
                "name": "Acme Corp",
                "line1": "123 Business Park",
                "city": "Mumbai",
                "state": "Maharashtra",
                "state_code": "27",
                "pincode": "400001"
            },
            "same_as_shipping": true,
            "items": [
                {
                    "product_id": "uuid",
                    "quantity": 100,
                    "branding_details": {
                        "method": "screen_print",
                        "position": "front_center"
                    },
                    "packaging_option": "Premium Box"
                }
            ],
            "customer_notes": "Deliver before Diwali"
        }
    
    Response:
        Full order details with order_number
    """
    permission_classes = [IsAuthenticated]
    
    @transaction.atomic
    def post(self, request):
        # Validate user has a company
        if not request.user.company:
            return Response(
                {'error': 'You must be associated with a company to place orders.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate company is active
        if not request.user.company.is_active:
            return Response(
                {'error': 'Your company account is not active.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        serializer = OrderCreateSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            order = serializer.save()
            
            # Send notification email to backend team
            email_sent = send_order_notification(order)
            
            response_data = serializer.data
            response_data['message'] = 'Order placed successfully.'
            response_data['email_sent'] = email_sent
            
            if not email_sent:
                response_data['warning'] = 'Order created but notification email failed. Our team will still process your order.'
            
            return Response(response_data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ORDER HISTORY (for buyers)

class OrderListView(APIView):
    """
    List user's orders.
    
    GET /orders/
    
    Query Parameters:
        status: Filter by status
        search: Search by order number
        ordering: Sort field (-created_at default)
    """
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsPagination
    
    def get(self, request):
        # Get orders for user's company
        if not request.user.company:
            return Response(
                {'error': 'You must be associated with a company.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        queryset = Order.objects.filter(company=request.user.company)
        
        # Filter by status
        order_status = request.query_params.get('status')
        if order_status:
            queryset = queryset.filter(status=order_status)
        
        # Search by order number
        search = request.query_params.get('search')
        if search:
            queryset = queryset.filter(order_number__icontains=search)
        
        # Ordering
        ordering = request.query_params.get('ordering', '-created_at')
        allowed_ordering = ['created_at', '-created_at', 'order_number', '-order_number', 'total_amount', '-total_amount']
        if ordering in allowed_ordering:
            queryset = queryset.order_by(ordering)
        
        # Paginate
        paginator = self.pagination_class()
        paginated_queryset = paginator.paginate_queryset(queryset, request)
        
        serializer = OrderListSerializer(paginated_queryset, many=True)
        return paginator.get_paginated_response(serializer.data)


class OrderDetailView(APIView):
    """
    Order detail endpoint.
    
    GET /orders/{id}/
    """
    permission_classes = [IsAuthenticated]
    
    def get(self, request, pk):
        try:
            order = Order.objects.prefetch_related('lines__product').get(pk=pk)
            
            # Check permission
            if not request.user.is_superuser and not request.user.is_ops_user:
                if order.company != request.user.company:
                    return Response(
                        {'error': 'Permission denied.'},
                        status=status.HTTP_403_FORBIDDEN
                    )
            
            serializer = OrderDetailSerializer(order)
            return Response(serializer.data)
            
        except Order.DoesNotExist:
            return Response(
                {'error': 'Order not found.'},
                status=status.HTTP_404_NOT_FOUND
            )


class OrderCancelView(APIView):
    """
    Cancel order endpoint.
    
    POST /orders/{id}/cancel/
    
    Request Body:
        {
            "reason": "Optional cancellation reason"
        }
    """
    permission_classes = [IsAuthenticated]
    
    def post(self, request, pk):
        try:
            order = Order.objects.get(pk=pk)
            
            # Check permission
            if not request.user.is_superuser and not request.user.is_ops_user:
                if order.company != request.user.company:
                    return Response(
                        {'error': 'Permission denied.'},
                        status=status.HTTP_403_FORBIDDEN
                    )
            
            serializer = OrderCancelSerializer(
                data=request.data,
                context={'order': order}
            )
            
            if serializer.is_valid():
                old_status = order.status
                order.status = Order.Status.CANCELLED
                
                reason = serializer.validated_data.get('reason', '')
                if reason:
                    order.internal_notes = f"{order.internal_notes or ''}\n[CANCELLED] {reason}".strip()
                
                order.save(update_fields=['status', 'internal_notes', 'updated_at'])
                
                # Cancel all line items
                order.lines.update(status=OrderLine.Status.CANCELLED)
                
                # Send status update email
                send_order_status_update(order, old_status, 'cancelled')
                
                return Response({
                    'message': 'Order cancelled successfully.',
                    'order': OrderDetailSerializer(order).data
                })
            
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        except Order.DoesNotExist:
            return Response(
                {'error': 'Order not found.'},
                status=status.HTTP_404_NOT_FOUND
            )


# ADMIN/BACKEND VIEWS

class OrderAdminListView(APIView):
    """
    List all orders (ops/admin only).
    
    GET /orders/admin/
    
    Query Parameters:
        status: Filter by status
        payment_status: Filter by payment status
        company: Filter by company ID
        search: Search by order number, company name, contact email
        ordering: Sort field
    """
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsPagination
    
    def get(self, request):
        # Check permission
        if not request.user.is_superuser and not request.user.is_ops_user:
            return Response(
                {'error': 'Permission denied.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        queryset = Order.objects.select_related('company', 'user').all()
        
        # Filters
        order_status = request.query_params.get('status')
        if order_status:
            queryset = queryset.filter(status=order_status)
        
        payment_status = request.query_params.get('payment_status')
        if payment_status:
            queryset = queryset.filter(payment_status=payment_status)
        
        company_id = request.query_params.get('company')
        if company_id:
            queryset = queryset.filter(company_id=company_id)
        
        # Search
        search = request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(order_number__icontains=search) |
                Q(company__name__icontains=search) |
                Q(contact_email__icontains=search) |
                Q(contact_name__icontains=search)
            )
        
        # Date range
        date_from = request.query_params.get('date_from')
        date_to = request.query_params.get('date_to')
        if date_from:
            queryset = queryset.filter(created_at__date__gte=date_from)
        if date_to:
            queryset = queryset.filter(created_at__date__lte=date_to)
        
        # Ordering
        ordering = request.query_params.get('ordering', '-created_at')
        allowed_ordering = [
            'created_at', '-created_at',
            'order_number', '-order_number',
            'total_amount', '-total_amount',
            'status', '-status',
        ]
        if ordering in allowed_ordering:
            queryset = queryset.order_by(ordering)
        
        # Paginate
        paginator = self.pagination_class()
        paginated_queryset = paginator.paginate_queryset(queryset, request)
        
        serializer = OrderListSerializer(paginated_queryset, many=True)
        return paginator.get_paginated_response(serializer.data)


class OrderUpdateView(APIView):
    """
    Update order (ops/admin only).
    
    PATCH /orders/{id}/update/
    
    Request Body:
        {
            "status": "confirmed",
            "payment_status": "partial",
            "tax_amount": "1000.00",
            "shipping_amount": "500.00",
            "internal_notes": "Confirmed via phone"
        }
    """
    permission_classes = [IsAuthenticated]
    
    def patch(self, request, pk):
        # Check permission
        if not request.user.is_superuser and not request.user.is_ops_user:
            return Response(
                {'error': 'Permission denied.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            order = Order.objects.get(pk=pk)
            old_status = order.status
            
            serializer = OrderUpdateSerializer(
                order,
                data=request.data,
                partial=True
            )
            
            if serializer.is_valid():
                order = serializer.save()
                
                # Send status update email if status changed
                new_status = order.status
                if old_status != new_status:
                    send_order_status_update(order, old_status, new_status)
                
                return Response({
                    'message': 'Order updated successfully.',
                    'order': OrderDetailSerializer(order).data
                })
            
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        except Order.DoesNotExist:
            return Response(
                {'error': 'Order not found.'},
                status=status.HTTP_404_NOT_FOUND
            )


class OrderStatsView(APIView):
    """
    Order statistics (ops/admin only).
    
    GET /orders/admin/stats/
    
    Returns summary statistics for dashboard.
    """
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        # Check permission
        if not request.user.is_superuser and not request.user.is_ops_user:
            return Response(
                {'error': 'Permission denied.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        from django.db.models import Count, Sum
        from django.utils import timezone
        from datetime import timedelta
        
        today = timezone.now().date()
        week_ago = today - timedelta(days=7)
        month_ago = today - timedelta(days=30)
        
        # Total counts by status
        status_counts = dict(
            Order.objects.values('status')
            .annotate(count=Count('id'))
            .values_list('status', 'count')
        )
        
        # Recent orders
        recent_orders = Order.objects.filter(created_at__date__gte=week_ago).count()
        
        # Revenue (completed orders)
        total_revenue = Order.objects.filter(
            status=Order.Status.COMPLETED
        ).aggregate(total=Sum('total_amount'))['total'] or 0
        
        monthly_revenue = Order.objects.filter(
            status=Order.Status.COMPLETED,
            created_at__date__gte=month_ago
        ).aggregate(total=Sum('total_amount'))['total'] or 0
        
        # Pending action
        pending_action = Order.objects.filter(
            status=Order.Status.SUBMITTED
        ).count()
        
        return Response({
            'status_counts': status_counts,
            'total_orders': Order.objects.count(),
            'recent_orders_7d': recent_orders,
            'pending_action': pending_action,
            'total_revenue': str(total_revenue),
            'monthly_revenue_30d': str(monthly_revenue),
        })