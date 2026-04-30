from rest_framework import serializers


class GenerateProposalSerializer(serializers.Serializer):
    client_name = serializers.CharField(required=False, allow_blank=True, max_length=255)
    project_description = serializers.CharField(required=False, allow_blank=True)
    scope = serializers.CharField(required=False, allow_blank=True)
    pricing = serializers.CharField(required=False, allow_blank=True)
    tone = serializers.CharField(required=False, allow_blank=True, max_length=64)
