from django.contrib import admin

from apps.proposals.models import Proposal, ProposalVersion


class ProposalVersionInline(admin.TabularInline):
    model = ProposalVersion
    extra = 0
    readonly_fields = ("id", "created_at")


@admin.register(Proposal)
class ProposalAdmin(admin.ModelAdmin):
    list_display = ("title", "client_name", "status", "user", "updated_at")
    list_filter = ("status",)
    search_fields = ("title", "client_name")
    inlines = [ProposalVersionInline]


@admin.register(ProposalVersion)
class ProposalVersionAdmin(admin.ModelAdmin):
    list_display = ("proposal", "created_at")
