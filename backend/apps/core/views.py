import logging

from django.conf import settings
from django.core.mail import send_mail
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from apps.core.serializers import ContactMessageSerializer

logger = logging.getLogger(__name__)


class ContactMessageView(APIView):
    permission_classes = (permissions.AllowAny,)
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "contact"

    def post(self, request):
        ser = ContactMessageSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        name = ser.validated_data["name"]
        email = ser.validated_data["email"]
        message = ser.validated_data["message"]

        body = f"From: {name} <{email}>\n\n{message}"
        subject = f"[Proposa.ai contact] {name}"

        inbox = getattr(settings, "CONTACT_INBOX_EMAIL", "") or ""
        if inbox:
            try:
                send_mail(
                    subject=subject,
                    message=body,
                    from_email=settings.DEFAULT_FROM_EMAIL,
                    recipient_list=[inbox],
                    fail_silently=False,
                )
            except Exception:
                logger.exception("Contact form email failed")
                return Response(
                    {"detail": "Could not deliver message. Try again later."},
                    status=status.HTTP_503_SERVICE_UNAVAILABLE,
                )
        else:
            logger.info("Contact form (no CONTACT_INBOX_EMAIL): %s", body)

        return Response({"detail": "Thanks — we received your message."}, status=status.HTTP_201_CREATED)
