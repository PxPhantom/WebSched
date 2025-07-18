from django.core.mail import send_mail
from django.conf import settings

def send_websched_email(subject, message, to, html=None):
    print(f"[Email] Sending to {to} with subject: {subject}")
    try:
        result = send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[to],
            html_message=html,
        )
        print(f"[Email] send_mail returned: {result}")
        return result
    except Exception as e:
        print(f"[Email] Failed to send to {to}: {e}")
        return 0