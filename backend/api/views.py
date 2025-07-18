from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.models import User
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.conf import settings

from rest_framework import generics, status, serializers
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes

from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView

from api.email import send_websched_email

from .serializers import UserSerializer
User = get_user_model()

@api_view(['POST'])
@permission_classes([AllowAny])
def request_password_reset(request):
    email = request.data.get('email')
    try:
        user = User.objects.get(email=email)
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = default_token_generator.make_token(user)
        reset_link = f"{settings.FRONTEND_URL}/reset-password?uid={uid}&token={token}"


        send_websched_email(
            subject="🔐 WebSched Password Reset",
            to=user.email,
            message="Click the link to reset your password.",
            html=f"""
                <div style="font-family:sans-serif; padding:20px; border:1px solid #ccc; border-radius:10px;">
                    <h2>Password Reset Request</h2>
                    <p>Click the button below to reset your password:</p>
                    <a href="{reset_link}" style="display:inline-block;padding:12px 20px;background:#3B82F6;color:white;text-decoration:none;border-radius:5px;">Reset Password</a>
                    <p style="font-size:14px;color:#888;margin-top:20px;">
                        If you did not request this, you can ignore this email.
                    </p>
                </div>
            """
        )
        return Response({"message": "Password reset email sent."})
    except User.DoesNotExist:
        # Don't reveal if the email is registered
        return Response({"message": "If the email is registered, a reset link will be sent."})

@api_view(['POST'])
@permission_classes([AllowAny])
def reset_password(request):
    uid = request.data.get('uid')
    token = request.data.get('token')
    new_password = request.data.get('new_password')

    try:
        uid_decoded = urlsafe_base64_decode(uid).decode()
        user = User.objects.get(pk=uid_decoded)
    except (User.DoesNotExist, ValueError, TypeError, OverflowError):
        return Response({"error": "Invalid reset link."}, status=400)

    if not default_token_generator.check_token(user, token):
        return Response({"error": "Reset link is expired or invalid."}, status=400)

    user.set_password(new_password)
    user.save()
    return Response({"message": "Password has been reset."})

@api_view(['GET'])
@permission_classes([AllowAny])
def test_email(request):
    print("[TEST EMAIL] Endpoint hit")
    try:
        send_websched_email(
            subject="Welcome to WebSched!",
            message="Thanks for signing up!",
            to="noreply.websched@gmail.com",
            html="""
                <div style="
                    font-family:'Segoe UI', Roboto, sans-serif;
                    max-width:600px;
                    margin:0 auto;
                    padding:24px;
                    border-radius:16px;
                    background:#f9f9ff;
                    border:1px solid #e0e0f0;
                    box-shadow:0 0 20px rgba(0, 0, 0, 0.05);
                ">
                    <h1 style="color:#8B5CF6; text-align:center; font-weight:600;">
                        Welcome to <span style="color:#3B82F6;">WebSched</span>
                    </h1>

                    <p style="font-size:16px; color:#333;">
                        Your account is all set up! Start building your schedule and take control of your time.
                    </p>

                    <p style="font-size:16px; color:#333;">
                        If you ever need help or have questions, don’t reply here — this inbox isn’t monitored.
                        Instead, feel free to reach out at
                        <a href="mailto:websched@gmail.com?subject=WebSched%20Support%20Request&body=Hi%20WebSched%20Team,%0D%0A%0D%0AI%20need%20help%20with%20..." 
                        style="color:#3B82F6; text-decoration:none; font-weight:700;">
                            websched@gmail.com
                        </a>.
                    </p>

                    <hr style="margin:24px 0; border:none; border-top:1px solid #ddd;">

                    <p style="font-size:14px; color:#777;">Thanks again for joining us — happy scheduling!</p>
                    <p style="font-size:14px; color:#777;">– Team WebSched 💜</p>
                </div>
                """
        )
        return Response({'message': 'Test email sent!'})
    except Exception as e:
        print("[TEST EMAIL] Failed:", e)
        return Response({'message': 'Email failed to send.'}, status=200)

class CreateUserView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [AllowAny]

    def perform_create(self, serializer):
        user = serializer.save()
        print("CREATING USER WITH EMAIL:", user.email)

        try:
            send_websched_email(
                subject="Welcome to WebSched!",
                message="Thanks for signing up!",
                to=user.email,
                 html="""
                <div style="
                    font-family:'Segoe UI', Roboto, sans-serif;
                    max-width:600px;
                    margin:0 auto;
                    padding:24px;
                    border-radius:16px;
                    background:#f9f9ff;
                    border:1px solid #e0e0f0;
                    box-shadow:0 0 20px rgba(0, 0, 0, 0.05);
                ">
                    <h1 style="color:#8B5CF6; text-align:center; font-weight:600;">
                        Welcome to <span style="color:#3B82F6;">WebSched</span>
                    </h1>

                    <p style="font-size:16px; color:#333;">
                        Your account is all set up! Start building your schedule and take control of your time.
                    </p>

                    <p style="font-size:16px; color:#333;">
                        If you ever need help or have questions, don’t reply here — this inbox isn’t monitored.
                        Instead, feel free to reach out at
                        <a href="mailto:websched@gmail.com?subject=WebSched%20Support%20Request&body=Hi%20WebSched%20Team,%0D%0A%0D%0AI%20need%20help%20with%20..." 
                        style="color:#3B82F6; text-decoration:none; font-weight:700;">
                            websched@gmail.com
                        </a>.
                    </p>

                    <hr style="margin:24px 0; border:none; border-top:1px solid #ddd;">

                    <p style="font-size:14px; color:#777;">Thanks again for joining us — happy scheduling!</p>
                    <p style="font-size:14px; color:#777;">– Team WebSched 💜</p>
                </div>
                """
            )
        except Exception as e:
            print("Welcome email failed:", e)

        return user

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        identifier = attrs.get("username")
        password = attrs.get("password")

        # Try to find user by email if direct username lookup fails
        try:
            user = User.objects.get(email__iexact=identifier)
            username = user.username
        except User.DoesNotExist:
            username = identifier

        user = authenticate(username=username, password=password)

        if user is None:
            raise serializers.ValidationError("Invalid credentials.")

        data = super().validate({"username": user.username, "password": password})
        return data

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

class DeleteAccountView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request):
        user = request.user
        user.delete()
        return Response({"detail": "Account deleted successfully."}, status=status.HTTP_204_NO_CONTENT)

class CheckAvailabilityView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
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