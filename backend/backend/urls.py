from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from django.contrib.auth import views as auth_views
from api.views import (
    CreateUserView,
    CurrentUserView,
    UpdateUsernameView,
    UpdateEmailView,
    ChangePasswordView,
    CheckAvailabilityView,
    DeleteAccountView,
    CustomTokenObtainPairView,
    test_email,
    request_password_reset,
    reset_password
)

urlpatterns = [
    path('admin/', admin.site.urls),

    # Auth & User Endpoints
    path('api/user/register/', CreateUserView.as_view(), name='register'),
    path('api/user/me/', CurrentUserView.as_view(), name='user-detail'),
    path('api/user/update-username/', UpdateUsernameView.as_view(), name='update-username'),
    path('api/user/update-email/', UpdateEmailView.as_view(), name='update-email'),
    path('api/user/change-password/', ChangePasswordView.as_view(), name='change-password'),
    path('api/user/check-availability/', CheckAvailabilityView.as_view(), name='check-availability'),
    path('api/user/delete-account/', DeleteAccountView.as_view(), name='delete-account'),
    path('api/user/request-password-reset/', request_password_reset),
    path('api/user/reset-password/', reset_password),
    
    # JWT Token Authentication
    path('api/token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='refresh_token'),

    # DRF Browsable API Login
    path('api-auth/', include('rest_framework.urls')),

    # Other app routes
    path('api/', include('timetables.urls')),
    path('api/email-sender/', test_email),
]