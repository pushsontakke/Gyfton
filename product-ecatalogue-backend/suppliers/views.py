"""
Supplier Views
==============

API views for supplier management.

Endpoints:
    Registration:
        POST /suppliers/register/          → Supplier registration
    
    Profile:
        GET  /suppliers/me/                → Current supplier profile
        PATCH /suppliers/me/               → Update profile
        PATCH /suppliers/me/kyc/           → Upload KYC documents
        PATCH /suppliers/me/bank/          → Update bank details
        PATCH /suppliers/me/capabilities/  → Update capabilities
    
    List/Detail:
        GET  /suppliers/                   → List suppliers
        GET  /suppliers/{id}/              → Supplier detail
    
    Ops/Admin:
        PATCH /suppliers/{id}/verify/      → Verify supplier documents
        PATCH /suppliers/{id}/status/      → Update supplier status
        PATCH /suppliers/{id}/score/       → Update supplier score
        PATCH /suppliers/{id}/reviewer/    → Assign reviewer
"""

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.authtoken.models import Token
from rest_framework.pagination import PageNumberPagination
from django.db import transaction

from .models import Supplier
from .serializers import *


class StandardResultsPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


# SUPPLIER REGISTRATION

class SupplierRegisterView(APIView):
    """
    Supplier registration endpoint.
    
    POST /suppliers/register/
    
    Creates a new supplier with an admin user.
    Returns supplier details and auth token.
    """
    
    permission_classes = [AllowAny]
    
    @transaction.atomic
    def post(self, request):
        serializer = SupplierRegistrationSerializer(data=request.data)
        
        if serializer.is_valid():
            supplier = serializer.save()
            admin_user = serializer._admin_user
            token, _ = Token.objects.get_or_create(user=admin_user)
            
            response_data = serializer.data
            response_data['token'] = token.key
            response_data['message'] = 'Registration successful. Please complete KYC verification.'
            
            return Response(response_data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# SUPPLIER PROFILE (for supplier users)

class SupplierMeView(APIView):
    """
    Current supplier profile endpoint.
    
    GET /suppliers/me/    → Get current user's supplier profile
    PATCH /suppliers/me/  → Update supplier profile
    """
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        if not request.user.supplier:
            return Response(
                {'error': 'You are not associated with any supplier.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        return Response(SupplierDetailSerializer(request.user.supplier).data)
    
    def patch(self, request):
        if not request.user.supplier:
            return Response(
                {'error': 'You are not associated with any supplier.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = SupplierProfileUpdateSerializer(
            request.user.supplier,
            data=request.data,
            partial=True
        )
        
        if serializer.is_valid():
            serializer.save()
            return Response(SupplierDetailSerializer(request.user.supplier).data)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class SupplierKYCView(APIView):
    """
    Supplier KYC documents endpoint.
    
    PATCH /suppliers/me/kyc/  → Upload/update KYC documents
    """
    permission_classes = [IsAuthenticated]
    
    def patch(self, request):
        if not request.user.supplier:
            return Response(
                {'error': 'You are not associated with any supplier.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = SupplierKYCUpdateSerializer(
            request.user.supplier,
            data=request.data,
            partial=True
        )
        
        if serializer.is_valid():
            serializer.save()
            return Response({
                'message': 'KYC documents updated. Pending verification.',
                'supplier': SupplierDetailSerializer(request.user.supplier).data
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class SupplierBankView(APIView):
    """
    Supplier bank details endpoint.
    
    PATCH /suppliers/me/bank/  → Update bank details
    """
    permission_classes = [IsAuthenticated]
    
    def patch(self, request):
        if not request.user.supplier:
            return Response(
                {'error': 'You are not associated with any supplier.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = SupplierBankUpdateSerializer(
            request.user.supplier,
            data=request.data,
            partial=True
        )
        
        if serializer.is_valid():
            serializer.save()
            return Response({
                'message': 'Bank details updated. Pending verification.',
                'supplier': SupplierDetailSerializer(request.user.supplier).data
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class SupplierCapabilitiesView(APIView):
    """
    Supplier capabilities endpoint.
    
    PATCH /suppliers/me/capabilities/  → Update capabilities
    """
    permission_classes = [IsAuthenticated]
    
    def patch(self, request):
        if not request.user.supplier:
            return Response(
                {'error': 'You are not associated with any supplier.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = SupplierCapabilitiesUpdateSerializer(
            request.user.supplier,
            data=request.data,
            partial=True
        )
        
        if serializer.is_valid():
            serializer.save()
            return Response(SupplierDetailSerializer(request.user.supplier).data)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# SUPPLIER LIST/DETAIL

class SupplierListView(APIView):
    """
    List suppliers endpoint.
    
    GET /suppliers/
    
    Query Parameters:
        business_type: Filter by type
        onboarding_status: Filter by status
        is_live: Filter live suppliers
        category: Filter by category expertise
    """
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsPagination
    
    def get(self, request):
        # Only ops/admin can see all suppliers
        if not request.user.is_superuser and not request.user.is_ops_user:
            return Response(
                {'error': 'Permission denied.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        queryset = Supplier.objects.filter(is_active=True)
        
        # Filters
        business_type = request.query_params.get('business_type')
        if business_type:
            queryset = queryset.filter(business_type=business_type)
        
        onboarding_status = request.query_params.get('onboarding_status')
        if onboarding_status:
            queryset = queryset.filter(onboarding_status=onboarding_status)
        
        is_live = request.query_params.get('is_live')
        if is_live is not None:
            queryset = queryset.filter(is_live=is_live.lower() in ['true', '1', 'yes'])
        
        category = request.query_params.get('category')
        if category:
            queryset = queryset.filter(category_expertise__icontains=category)
        
        # Search
        search = request.query_params.get('search')
        if search:
            from django.db.models import Q
            queryset = queryset.filter(
                Q(business_name__icontains=search) |
                Q(gstin__icontains=search) |
                Q(contact_email__icontains=search)
            )
        
        # Ordering
        ordering = request.query_params.get('ordering', '-created_at')
        allowed_ordering = ['created_at', '-created_at', 'business_name', '-business_name', 'supplier_score', '-supplier_score']
        if ordering in allowed_ordering:
            queryset = queryset.order_by(ordering)
        
        # Paginate
        paginator = self.pagination_class()
        paginated_queryset = paginator.paginate_queryset(queryset, request)
        
        serializer = SupplierListSerializer(paginated_queryset, many=True)
        return paginator.get_paginated_response(serializer.data)


class SupplierDetailView(APIView):
    """
    Supplier detail endpoint.
    
    GET /suppliers/{id}/
    """
    permission_classes = [IsAuthenticated]
    
    def get(self, request, pk):
        try:
            supplier = Supplier.objects.get(pk=pk)
            
            # Check permission
            if request.user.is_superuser or request.user.is_ops_user:
                # Full access for ops/admin
                serializer = SupplierDetailSerializer(supplier)
            elif request.user.supplier == supplier:
                # Own supplier profile
                serializer = SupplierDetailSerializer(supplier)
            else:
                # Public view for other users
                serializer = SupplierPublicSerializer(supplier)
            
            return Response(serializer.data)
            
        except Supplier.DoesNotExist:
            return Response(
                {'error': 'Supplier not found.'},
                status=status.HTTP_404_NOT_FOUND
            )


# OPS/ADMIN VIEWS

class SupplierVerifyView(APIView):
    """
    Verify supplier documents (Ops only).
    
    PATCH /suppliers/{id}/verify/
    """
    permission_classes = [IsAuthenticated]
    
    def patch(self, request, pk):
        if not request.user.is_superuser and not request.user.is_ops_user:
            return Response(
                {'error': 'Permission denied.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            supplier = Supplier.objects.get(pk=pk)
            
            serializer = SupplierVerificationSerializer(data=request.data)
            
            if serializer.is_valid():
                serializer.update(supplier, serializer.validated_data)
                return Response({
                    'message': 'Verification updated.',
                    'supplier': SupplierDetailSerializer(supplier).data
                })
            
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        except Supplier.DoesNotExist:
            return Response(
                {'error': 'Supplier not found.'},
                status=status.HTTP_404_NOT_FOUND
            )


class SupplierStatusView(APIView):
    """
    Update supplier status (Ops only).
    
    PATCH /suppliers/{id}/status/
    
    Actions: go_live, suspend, terminate, reactivate
    """
    permission_classes = [IsAuthenticated]
    
    def patch(self, request, pk):
        if not request.user.is_superuser and not request.user.is_ops_user:
            return Response(
                {'error': 'Permission denied.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            supplier = Supplier.objects.get(pk=pk)
            
            serializer = SupplierStatusUpdateSerializer(data=request.data)
            
            if serializer.is_valid():
                try:
                    serializer.update(supplier, serializer.validated_data)
                    return Response({
                        'message': f"Supplier status updated to {supplier.onboarding_status}.",
                        'supplier': SupplierDetailSerializer(supplier).data
                    })
                except Exception as e:
                    return Response(
                        {'error': str(e)},
                        status=status.HTTP_400_BAD_REQUEST
                    )
            
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        except Supplier.DoesNotExist:
            return Response(
                {'error': 'Supplier not found.'},
                status=status.HTTP_404_NOT_FOUND
            )


class SupplierScoreView(APIView):
    """
    Update supplier score (Ops only).
    
    PATCH /suppliers/{id}/score/
    """
    permission_classes = [IsAuthenticated]
    
    def patch(self, request, pk):
        if not request.user.is_superuser and not request.user.is_ops_user:
            return Response(
                {'error': 'Permission denied.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            supplier = Supplier.objects.get(pk=pk)
            
            serializer = SupplierScoreUpdateSerializer(data=request.data)
            
            if serializer.is_valid():
                serializer.update(supplier, serializer.validated_data)
                return Response({
                    'message': 'Supplier score updated.',
                    'supplier': SupplierDetailSerializer(supplier).data
                })
            
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        except Supplier.DoesNotExist:
            return Response(
                {'error': 'Supplier not found.'},
                status=status.HTTP_404_NOT_FOUND
            )


class SupplierAssignReviewerView(APIView):
    """
    Assign ops reviewer to supplier (Ops only).
    
    PATCH /suppliers/{id}/reviewer/
    """
    permission_classes = [IsAuthenticated]
    
    def patch(self, request, pk):
        if not request.user.is_superuser and not request.user.is_ops_user:
            return Response(
                {'error': 'Permission denied.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            supplier = Supplier.objects.get(pk=pk)
            
            serializer = SupplierAssignReviewerSerializer(data=request.data)
            
            if serializer.is_valid():
                serializer.update(supplier, serializer.validated_data)
                return Response({
                    'message': 'Reviewer assigned.',
                    'supplier': SupplierDetailSerializer(supplier).data
                })
            
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        except Supplier.DoesNotExist:
            return Response(
                {'error': 'Supplier not found.'},
                status=status.HTTP_404_NOT_FOUND
            )