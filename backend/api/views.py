from django.contrib.auth.models import User
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.views import APIView
from rest_framework.response import Response
from .serializers import UserSerializer
from rest_framework import status
from django.contrib.auth.hashers import check_password
from rest_framework.decorators import api_view
from rest_framework.decorators import permission_classes

class CreateUserView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [AllowAny]
    def perform_create(self, serializer):
        print("CREATING USER WITH EMAIL:", serializer.validated_data['email'])
        return super().perform_create(serializer)

@api_view(['POST'])
@permission_classes([AllowAny])
def check_availability(request):
    username = request.data.get('username')
    email = request.data.get('email')
    current_user = request.user if request.user.is_authenticated else None

    if username:
        qs = User.objects.filter(username__iexact=username)
        if current_user:
            qs = qs.exclude(id=current_user.id)
        if qs.exists():
            return Response({'username': 'Username is already taken.'}, status=status.HTTP_400_BAD_REQUEST)

    if email:
        qs = User.objects.filter(email__iexact=email)
        if current_user:
            qs = qs.exclude(id=current_user.id)
        if qs.exists():
            return Response({'email': 'Email is already in use.'}, status=status.HTTP_400_BAD_REQUEST)

    return Response({'detail': 'Available'}, status=status.HTTP_200_OK)

# Get current user info
class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        user = request.user
        return Response({
            "username": user.username,
            "email": user.email
        })
        
# ✅ Update Username
class UpdateUsernameView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request):
        new_username = request.data.get('username')
        if not new_username:
            return Response({"detail": "Username is required."}, status=status.HTTP_400_BAD_REQUEST)

        request.user.username = new_username
        request.user.save()
        return Response({"detail": "Username updated successfully!"})


# ✅ Update Email
class UpdateEmailView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request):
        new_email = request.data.get('email')
        if not new_email:
            return Response({"detail": "Email is required."}, status=status.HTTP_400_BAD_REQUEST)

        request.user.email = new_email
        request.user.save()
        return Response({"detail": "Email updated successfully!"})


# ✅ Change Password
class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request):
        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')

        if not old_password or not new_password:
            return Response({"detail": "Old and new passwords are required."}, status=status.HTTP_400_BAD_REQUEST)

        if not request.user.check_password(old_password):
            return Response({"detail": "Old password is incorrect."}, status=status.HTTP_400_BAD_REQUEST)

        request.user.set_password(new_password)
        request.user.save()
        return Response({"detail": "Password updated successfully!"})