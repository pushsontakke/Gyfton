from django.urls import path
from .views import *

app_name = 'catalogue'

urlpatterns = [
    path('products', ProductListView.as_view(), name="list-product"),
    path('product/<slug:slug>', ProductDetailView.as_view(), name="product-details"),
    path('products/<slug:slug>/request-sample/', SampleRequestView.as_view(), name='sample-request'),
    path('categories', CategoryListView.as_view(), name="list-categories"),
    path('category/<slug:slug>', CategoryDetailsView.as_view(), name="category-details"),
]