from openai import OpenAIError
from rest_framework import status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from apps.ai.serializers import GenerateProposalSerializer
from apps.ai.services import GenerationInput, OpenAIProposalGenerator


class GenerateProposalView(APIView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "ai_generate"

    def post(self, request):
        ser = GenerateProposalSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        data = ser.validated_data
        generator = OpenAIProposalGenerator()
        try:
            content = generator.generate(
                GenerationInput(
                    client_name=data.get("client_name") or "",
                    project_description=data.get("project_description") or "",
                    scope=data.get("scope") or "",
                    pricing=data.get("pricing") or "",
                    tone=data.get("tone") or "",
                )
            )
        except OpenAIError as exc:
            return Response(
                {"detail": str(exc) or "AI provider request failed."},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        return Response({"content": content}, status=status.HTTP_200_OK)
