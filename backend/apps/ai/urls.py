from django.urls import path

from apps.ai.views import GenerateProposalView

urlpatterns = [
    path("ai/generate", GenerateProposalView.as_view(), name="ai-generate"),
]
