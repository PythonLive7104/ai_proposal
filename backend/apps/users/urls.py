from django.urls import path

from apps.users.views import (
    ForgotPasswordView,
    MeView,
    PasswordChangeView,
    ResetPasswordView,
)

urlpatterns = [
    path("me", MeView.as_view(), name="me"),
    path("me/password", PasswordChangeView.as_view(), name="me-password"),
    path("auth/forgot-password", ForgotPasswordView.as_view(), name="forgot-password"),
    path("auth/reset-password", ResetPasswordView.as_view(), name="reset-password"),
]
