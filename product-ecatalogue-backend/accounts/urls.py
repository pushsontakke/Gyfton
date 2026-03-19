"""
Accounts URL Configuration
==========================

URL patterns for authentication and user management.

Endpoints:
    /auth/register/                  → Company + Admin registration
    /auth/login/                     → User login
    /auth/logout/                    → User logout
    /auth/password/change/           → Change password
    /auth/password/reset/            → Request password reset
    /auth/me/                        → Current user profile
    /auth/company/                   → Current user's company
    
    /companies/{id}/                 → Company detail
    /companies/{id}/users/           → Company users list
    /companies/{id}/users/invite/    → Invite user to company
    
    /users/{id}/role/                → Update user role
    /users/{id}/                     → Deactivate user
    /users/{id}/reactivate/          → Reactivate user
"""

from django.urls import path
from .views import *

app_name = 'accounts'

urlpatterns = [
    # AUTHENTICATION
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/logout/', LogoutView.as_view(), name='logout'),
    path('auth/password/change/', PasswordChangeView.as_view(), name='password-change'),
    path('auth/password/reset/', PasswordResetRequestView.as_view(), name='password-reset'),
    
    # PROFILE
    path('auth/me/', CurrentUserView.as_view(), name='current-user'),
    path('auth/company/', MyCompanyView.as_view(), name='my-company'),
    
    # COMPANY
    path('companies/<uuid:pk>/', CompanyDetailView.as_view(), name='company-detail'),
    path('companies/<uuid:pk>/users/', CompanyUsersView.as_view(), name='company-users'),
    path('companies/<uuid:pk>/users/invite/', UserInviteView.as_view(), name='user-invite'),
    
    # USER MANAGEMENT
    path('users/<uuid:pk>/role/', UserRoleUpdateView.as_view(), name='user-role-update'),
    path('users/<uuid:pk>/', UserDeactivateView.as_view(), name='user-deactivate'),
    path('users/<uuid:pk>/reactivate/', UserReactivateView.as_view(), name='user-reactivate'),
]