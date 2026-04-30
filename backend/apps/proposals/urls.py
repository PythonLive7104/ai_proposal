from django.urls import path

from apps.proposals.views import (
    ProposalDetailView,
    ProposalExportPdfView,
    ProposalListCreateView,
    ProposalVersionListCreateView,
    RestoreVersionView,
    SharePublicView,
)

urlpatterns = [
    path("proposals", ProposalListCreateView.as_view(), name="proposal-list"),
    path("proposals/<uuid:pk>", ProposalDetailView.as_view(), name="proposal-detail"),
    path(
        "proposals/<uuid:proposal_id>/versions",
        ProposalVersionListCreateView.as_view(),
        name="proposal-versions",
    ),
    path(
        "proposals/<uuid:proposal_id>/versions/<uuid:version_id>/restore",
        RestoreVersionView.as_view(),
        name="proposal-version-restore",
    ),
    path(
        "proposals/<uuid:proposal_id>/export/pdf",
        ProposalExportPdfView.as_view(),
        name="proposal-export-pdf",
    ),
    path("share/<uuid:public_id>", SharePublicView.as_view(), name="share-public"),
]
