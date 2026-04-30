from rest_framework import serializers

from apps.core.html_sanitize import sanitize_proposal_html
from apps.proposals.models import Proposal, ProposalVersion


class ProposalListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Proposal
        fields = (
            "id",
            "title",
            "client_name",
            "status",
            "public_id",
            "created_at",
            "updated_at",
        )


class ProposalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Proposal
        fields = (
            "id",
            "title",
            "client_name",
            "content",
            "status",
            "public_id",
            "project_description",
            "scope_text",
            "pricing_text",
            "tone",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "public_id", "created_at", "updated_at")

    def validate_content(self, value):
        return sanitize_proposal_html(value or "")


class ProposalVersionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProposalVersion
        fields = ("id", "content", "created_at")
        read_only_fields = ("id", "created_at")

    def validate_content(self, value):
        return sanitize_proposal_html(value or "")


class ShareProposalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Proposal
        fields = ("title", "client_name", "content", "updated_at")
