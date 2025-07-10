from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from api.views import CreateUserView, CurrentUserView  # import your views

from api.views import (
    CreateUserView,
    CurrentUserView,
    UpdateUsernameView,
    UpdateEmailView,
    ChangePasswordView,
    check_availability,
)

urlpatterns = [
    path('admin/', admin.site.urls),

    # Auth & User Endpoints
    path('api/user/register/', CreateUserView.as_view(), name='register'),
    path('api/user/me/', CurrentUserView.as_view(), name='user-detail'),
    path('api/user/update-username/', UpdateUsernameView.as_view(), name='update-username'),
    path('api/user/update-email/', UpdateEmailView.as_view(), name='update-email'),
    path('api/user/change-password/', ChangePasswordView.as_view(), name='change-password'),
    path("api/user/check-availability/", check_availability),

    path('api/token/', TokenObtainPairView.as_view(), name='get_token'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='refresh_token'),
    path('api-auth/', include('rest_framework.urls')),

    path('api/', include('timetables.urls')),
]
