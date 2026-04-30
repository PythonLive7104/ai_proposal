from django.db.models import Q
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.proposals.models import Proposal, ProposalVersion
from apps.proposals.pdf import proposal_html_to_pdf
from apps.proposals.serializers import (
    ProposalListSerializer,
    ProposalSerializer,
    ProposalVersionSerializer,
    ShareProposalSerializer,
)


class ProposalListCreateView(generics.ListCreateAPIView):
    def get_serializer_class(self):
        if self.request.method == "POST":
            return ProposalSerializer
        return ProposalListSerializer

    def get_queryset(self):
        qs = Proposal.objects.filter(user=self.request.user)
        st = self.request.query_params.get("status")
        valid_status = {choice.value for choice in Proposal.Status}
        if st in valid_status:
            qs = qs.filter(status=st)
        q = self.request.query_params.get("search")
        if q:
            qs = qs.filter(Q(title__icontains=q) | Q(client_name__icontains=q))
        return qs.distinct()

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ProposalDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ProposalSerializer

    def get_queryset(self):
        return Proposal.objects.filter(user=self.request.user)

    def update(self, request, *args, **kwargs):
        # Client sends partial bodies (autosave content-only, regenerate, etc.). PUT must not require every field.
        kwargs["partial"] = True
        return super().update(request, *args, **kwargs)


class ProposalVersionListCreateView(generics.ListCreateAPIView):
    serializer_class = ProposalVersionSerializer

    def get_proposal(self):
        return get_object_or_404(Proposal, pk=self.kwargs["proposal_id"], user=self.request.user)

    def get_queryset(self):
        return ProposalVersion.objects.filter(proposal=self.get_proposal())

    def perform_create(self, serializer):
        proposal = self.get_proposal()
        serializer.save(proposal=proposal)


class RestoreVersionView(APIView):
    def post(self, request, proposal_id, version_id):
        proposal = get_object_or_404(Proposal, pk=proposal_id, user=request.user)
        version = get_object_or_404(ProposalVersion, pk=version_id, proposal=proposal)
        proposal.content = version.content
        proposal.save(update_fields=["content", "updated_at"])
        return Response(ProposalSerializer(proposal).data)


class ProposalExportPdfView(APIView):
    def get(self, request, proposal_id):
        proposal = get_object_or_404(Proposal, pk=proposal_id, user=request.user)
        try:
            pdf_bytes = proposal_html_to_pdf(proposal.content or "")
        except RuntimeError:
            return Response({"detail": "Could not generate PDF."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        response = HttpResponse(pdf_bytes, content_type="application/pdf")
        safe_name = "".join(c for c in proposal.title if c.isalnum() or c in " -_")[:80] or "proposal"
        response["Content-Disposition"] = f'attachment; filename="{safe_name}.pdf"'
        return response


class SharePublicView(APIView):
    permission_classes = (permissions.AllowAny,)

    def get(self, request, public_id):
        proposal = get_object_or_404(Proposal, public_id=public_id)
        return Response(ShareProposalSerializer(proposal).data)
