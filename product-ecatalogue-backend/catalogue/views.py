from django.shortcuts import get_object_or_404, render

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.pagination import PageNumberPagination
from django.db.models import Q

from .models import *
from .serializers import *



class StandardResultPagination(PageNumberPagination):
    """
    Standard pagination for list views.
    
    Query params:
        - page: Page number (default: 1)
        - page_size: Items per page (default: 20, max: 100)
    
    Response format:
    {
        "count": 100,
        "next": "http://api.example.com/products/?page=2",
        "previous": null,
        "results": [...]
    }
    """
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


class ProductListView(APIView):
    pagination_class = StandardResultPagination

    def get(self, request):
        # ---------------------------------------------------------
        # 1. Base Query (Optimized)
        # ---------------------------------------------------------
        # We use select_related for 'category' (Foreign Key) 
        # and prefetch_related for 'images' (Reverse Relationship)
        # to ensure the Serializer doesn't trigger 100+ extra queries.
        queryset = Product.objects.filter(is_active=True)\
                                  .select_related('category')\
                                  .prefetch_related('images')

        # ---------------------------------------------------------
        # 2. Status Filter
        # ---------------------------------------------------------
        # Default to 'published' if the parameter is missing.
        status_param = request.query_params.get('status', 'published')
        
        valid_statuses = ['draft', 'published', 'archived']
        if status_param not in valid_statuses:
            return Response(
                {'error': f"Invalid status '{status_param}'. Valid options: {valid_statuses}"}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        queryset = queryset.filter(status=status_param)

        # ---------------------------------------------------------
        # 3. Search Filter
        # ---------------------------------------------------------
        search_query = request.query_params.get('search')
        if search_query:
            # Check both Title and Description (case-insensitive)
            queryset = queryset.filter(
                Q(title__icontains=search_query) | 
                Q(description__icontains=search_query)
            )

        # ---------------------------------------------------------
        # 4. Pagination (Critical for APIView)
        # ---------------------------------------------------------
        paginator = self.pagination_class()
        
        # This calculates the page and cuts the queryset slice (e.g., items 1-20)
        page = paginator.paginate_queryset(queryset, request)
        
        if page is not None:
            # Serialize ONLY the small slice of data (efficient)
            serializer = ProductListSerializer(page, many=True, context={'request': request})
            # Returns the full paginated response (with 'next', 'previous', 'count')
            return paginator.get_paginated_response(serializer.data)

        # ---------------------------------------------------------
        # 5. Fallback (Safety Net)
        # ---------------------------------------------------------
        # This only runs if pagination is misconfigured or returns None
        serializer = ProductListSerializer(queryset, many=True, context={'request': request})
        return Response(serializer.data)


class ProductDetailView(APIView):
    """
    url:
    'product/<slug:slug>'
    """
    def get(self, request, slug):
        product = get_object_or_404(Product, slug=slug)

        serializer = ProductDetailSerializer(product, context={'request': request})

        return Response(serializer.data)


class SampleRequestView(APIView):
    """
    POST /api/v1/products/<slug>/request-sample/
    """
    
    def post(self, request, slug):
        product = get_object_or_404(
            Product,
            slug=slug,
            status='published',
            is_active=True
        )
        
        # Quick validation
        if not product.sample_available:
            return Response(
                {'success': False, 'error': 'Samples not available for this product.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if product.samples_available <= 0:
            return Response(
                {'success': False, 'error': 'No samples currently in stock.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        serializer = SampleRequestSerializer(
            data=request.data,
            context={'product': product, 'request': request}
        )
        
        if serializer.is_valid():
            result = serializer.save()
            return Response(
                {
                    'success': True,
                    'message': 'Sample request submitted successfully.',
                    'data': result
                },
                status=status.HTTP_201_CREATED
            )
        
        return Response(
            {'success': False, 'errors': serializer.errors},
            status=status.HTTP_400_BAD_REQUEST
        )

        
class CategoryListView(APIView):
    """
    url:
    'categories'
    """
    def get(self, request):
        queryset = Category.objects.filter(is_active=True)
        serializer = CategorySerializer(queryset, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class CategoryDetailsView(APIView):
    """
    url:
    'category/<slug:slug>'
    """
    def get(self, request, slug):
        queryset = get_object_or_404(Category, slug=slug)
        serializer = CategorySerializer(queryset)
        return Response(serializer.data, status=status.HTTP_200_OK)