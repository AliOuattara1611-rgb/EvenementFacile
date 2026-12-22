from django.conf import settings


def notification_count(request):
    count = 0
    if request.user.is_authenticated:
        count = request.user.notifications.filter(is_read=False).count()
    return {
        "unread_notification_count": count,
        "email_verification_required": settings.EMAIL_VERIFICATION_REQUIRED,
    }
