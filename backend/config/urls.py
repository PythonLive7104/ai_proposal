from django.contrib import admin
from django.urls import include, path
from rest_framework_simplejwt.views import TokenRefreshView

from apps.users.views import LoginView, SignupView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/signup", SignupView.as_view(), name="auth-signup"),
    path("api/auth/login", LoginView.as_view(), name="auth-login"),
    path("api/auth/refresh", TokenRefreshView.as_view(), name="auth-refresh"),
    path("api/", include("apps.core.urls")),
    path("api/", include("apps.users.urls")),
    path("api/", include("apps.proposals.urls")),
    path("api/", include("apps.ai.urls")),
]
