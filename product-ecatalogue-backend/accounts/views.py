"""
Accounts Views
==============

API views for authentication and user management.

Endpoints:
    Authentication:
        POST /auth/register/           → Company + Admin registration
        POST /auth/login/              → User login (returns tokens)
        POST /auth/logout/             → User logout (blacklist token)
        POST /auth/password/change/    → Change password (authenticated)
        POST /auth/password/reset/     → Request password reset
    
    Profile:
        GET  /auth/me/                 → Current user profile
        PATCH /auth/me/                → Update profile
    
    Company:
        GET  /companies/{id}/          → Company detail
        PATCH /companies/{id}/         → Update company
    
    Team:
        GET  /companies/{id}/users/    → List company users
        POST /companies/{id}/users/invite/ → Invite user
        PATCH /users/{id}/role/        → Update user role (admin)
        DELETE /users/{id}/            → Deactivate user (admin)
"""

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.authtoken.models import Token
from django.contrib.auth import login, logout
from django.utils import timezone
from django.db import transaction

from .models import Company, User
from .serializers import (
    CompanyListSerializer,
    CompanyDetailSerializer,
    CompanyRegistrationSerializer,
    UserListSerializer,
    UserProfileSerializer,
    UserProfileUpdateSerializer,
    LoginSerializer,
    PasswordChangeSerializer,
    PasswordResetRequestSerializer,
    UserInviteSerializer,
    UserRoleUpdateSerializer,
)


# AUTHENTICATION VIEWS

class RegisterView(APIView):
    """
    Company registration endpoint.
    
    POST /auth/register/
    
    Creates a new company with an admin user.
    Returns company details and auth token.
    """
    permission_classes = [AllowAny]
    
    @transaction.atomic
    def post(self, request):
        serializer = CompanyRegistrationSerializer(data=request.data)
        
        if serializer.is_valid():
            company = serializer.save()
            admin_user = serializer._admin_user
            token, _ = Token.objects.get_or_create(user=admin_user)
            
            response_data = serializer.data
            response_data['token'] = token.key
            response_data['message'] = 'Registration successful. Please verify your email.'
            
            return Response(response_data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    """
    User login endpoint.
    
    POST /auth/login/
    
    Authenticates user and returns auth token.
    """
    permission_classes = [AllowAny]
    
    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={'request': request})
        
        if serializer.is_valid():
            user = serializer.validated_data['user']
            
            user.last_login = timezone.now()
            user.last_login_ip = self._get_client_ip(request)
            user.save(update_fields=['last_login', 'last_login_ip'])
            
            token, _ = Token.objects.get_or_create(user=user)
            login(request, user)
            
            return Response({
                'token': token.key,
                'user': UserProfileSerializer(user).data,
                'message': 'Login successful.'
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def _get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            return x_forwarded_for.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR')


class LogoutView(APIView):
    """User logout endpoint."""
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        try:
            request.user.auth_token.delete()
        except Token.DoesNotExist:
            pass
        
        logout(request)
        return Response({'message': 'Logout successful.'})


class PasswordChangeView(APIView):
    """Password change endpoint (authenticated users)."""
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        serializer = PasswordChangeSerializer(data=request.data, context={'request': request})
        
        if serializer.is_valid():
            serializer.save()
            Token.objects.filter(user=request.user).delete()
            token = Token.objects.create(user=request.user)
            
            return Response({
                'message': 'Password changed successfully.',
                'token': token.key
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PasswordResetRequestView(APIView):
    """Password reset request endpoint."""
    permission_classes = [AllowAny]
    
    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        
        if serializer.is_valid():
            email = serializer.validated_data['email']
            # TODO: Send reset email
            return Response({
                'message': 'If an account exists with this email, you will receive a password reset link.'
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# PROFILE VIEWS

class CurrentUserView(APIView):
    """Current user profile endpoint."""    
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        return Response(UserProfileSerializer(request.user).data)
    
    def patch(self, request):
        serializer = UserProfileUpdateSerializer(request.user, data=request.data, partial=True)
        
        if serializer.is_valid():
            serializer.save()
            return Response(UserProfileSerializer(request.user).data)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class MyCompanyView(APIView):
    """Current user's company endpoint."""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        if not request.user.company:
            return Response({'error': 'You are not associated with any company.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(CompanyDetailSerializer(request.user.company).data)
    
    def patch(self, request):
        if not request.user.company:
            return Response({'error': 'You are not associated with any company.'}, status=status.HTTP_404_NOT_FOUND)
        
        if not request.user.is_company_admin:
            return Response({'error': 'Only company admin can update company details.'}, status=status.HTTP_403_FORBIDDEN)
        
        serializer = CompanyDetailSerializer(request.user.company, data=request.data, partial=True)
        
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# COMPANY VIEWS

class CompanyDetailView(APIView):
    """Company detail endpoint."""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, pk):
        try:
            company = Company.objects.get(pk=pk)
            
            if not request.user.is_superuser:
                if request.user.company != company and not request.user.is_ops_user:
                    return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
            
            return Response(CompanyDetailSerializer(company).data)
            
        except Company.DoesNotExist:
            return Response({'error': 'Company not found.'}, status=status.HTTP_404_NOT_FOUND)
    
    def patch(self, request, pk):
        try:
            company = Company.objects.get(pk=pk)
            
            if not request.user.is_superuser:
                if request.user.company != company or not request.user.is_company_admin:
                    return Response({'error': 'Only company admin can update.'}, status=status.HTTP_403_FORBIDDEN)
            
            serializer = CompanyDetailSerializer(company, data=request.data, partial=True)
            
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        except Company.DoesNotExist:
            return Response({'error': 'Company not found.'}, status=status.HTTP_404_NOT_FOUND)


# TEAM MANAGEMENT VIEWS

class CompanyUsersView(APIView):
    """Company users list endpoint."""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, pk):
        try:
            company = Company.objects.get(pk=pk)
            
            if not request.user.is_superuser:
                if request.user.company != company and not request.user.is_ops_user:
                    return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
            
            users = User.objects.filter(company=company).order_by('full_name')
            
            role = request.query_params.get('role')
            if role:
                users = users.filter(role=role)
            
            is_active = request.query_params.get('is_active')
            if is_active is not None:
                users = users.filter(is_active=is_active.lower() in ['true', '1', 'yes'])
            
            return Response({
                'count': users.count(),
                'results': UserListSerializer(users, many=True).data
            })
            
        except Company.DoesNotExist:
            return Response({'error': 'Company not found.'}, status=status.HTTP_404_NOT_FOUND)


class UserInviteView(APIView):
    """Invite user to company endpoint."""
    permission_classes = [IsAuthenticated]
    
    @transaction.atomic
    def post(self, request, pk):
        try:
            company = Company.objects.get(pk=pk)
            
            if not request.user.is_superuser:
                if request.user.company != company or not request.user.is_company_admin:
                    return Response({'error': 'Only company admin can invite users.'}, status=status.HTTP_403_FORBIDDEN)
            
            serializer = UserInviteSerializer(data=request.data, context={'company': company})
            
            if serializer.is_valid():
                import secrets
                temp_password = secrets.token_urlsafe(16)
                
                user = User.objects.create_user(
                    email=serializer.validated_data['email'],
                    password=temp_password,
                    full_name=serializer.validated_data['full_name'],
                    company=company,
                    role=serializer.validated_data['role'],
                    designation=serializer.validated_data.get('designation', ''),
                    department=serializer.validated_data.get('department', ''),
                    is_email_verified=False,
                )
                
                return Response({
                    'message': 'User invited successfully.',
                    'user': UserListSerializer(user).data,
                    'temp_password': temp_password,
                }, status=status.HTTP_201_CREATED)
            
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        except Company.DoesNotExist:
            return Response({'error': 'Company not found.'}, status=status.HTTP_404_NOT_FOUND)


class UserRoleUpdateView(APIView):
    """Update user role endpoint."""
    permission_classes = [IsAuthenticated]
    
    def patch(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
            
            if not request.user.is_superuser:
                if request.user.company != user.company or not request.user.is_company_admin:
                    return Response({'error': 'Only company admin can update roles.'}, status=status.HTTP_403_FORBIDDEN)
                
                if request.user == user:
                    return Response({'error': 'Cannot modify your own role.'}, status=status.HTTP_400_BAD_REQUEST)
            
            serializer = UserRoleUpdateSerializer(data=request.data, context={'user': user})
            
            if serializer.is_valid():
                user.role = serializer.validated_data['role']
                if 'scopes' in serializer.validated_data:
                    user.scopes = serializer.validated_data['scopes']
                user.save(update_fields=['role', 'scopes', 'updated_at'])
                
                return Response({
                    'message': 'User role updated.',
                    'user': UserProfileSerializer(user).data
                })
            
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        except User.DoesNotExist:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)


class UserDeactivateView(APIView):
    """Deactivate user endpoint."""
    permission_classes = [IsAuthenticated]
    
    def delete(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
            
            if not request.user.is_superuser:
                if request.user.company != user.company or not request.user.is_company_admin:
                    return Response({'error': 'Only company admin can deactivate users.'}, status=status.HTTP_403_FORBIDDEN)
                
                if request.user == user:
                    return Response({'error': 'Cannot deactivate yourself.'}, status=status.HTTP_400_BAD_REQUEST)
                
                if user.role == User.Role.ADMIN:
                    admin_count = User.objects.filter(company=user.company, role=User.Role.ADMIN, is_active=True).count()
                    if admin_count <= 1:
                        return Response({'error': 'Cannot deactivate the last admin.'}, status=status.HTTP_400_BAD_REQUEST)
            
            user.is_active = False
            user.save(update_fields=['is_active', 'updated_at'])
            Token.objects.filter(user=user).delete()
            
            return Response({'message': 'User deactivated successfully.'})
            
        except User.DoesNotExist:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)


class UserReactivateView(APIView):
    """Reactivate user endpoint."""
    permission_classes = [IsAuthenticated]
    
    def post(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
            
            if not request.user.is_superuser:
                if request.user.company != user.company or not request.user.is_company_admin:
                    return Response({'error': 'Only company admin can reactivate users.'}, status=status.HTTP_403_FORBIDDEN)
            
            if user.is_active:
                return Response({'message': 'User is already active.'})
            
            user.is_active = True
            user.save(update_fields=['is_active', 'updated_at'])
            
            return Response({
                'message': 'User reactivated successfully.',
                'user': UserProfileSerializer(user).data
            })
            
        except User.DoesNotExist:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)