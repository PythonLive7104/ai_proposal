"""AI provider abstraction — OpenAI with deterministic dev fallback."""

from __future__ import annotations

import os
from dataclasses import dataclass
from typing import Protocol

from openai import OpenAI

from apps.ai.templates import PROPOSAL_SYSTEM_PROMPT, PROPOSAL_USER_TEMPLATE
from apps.core.html_sanitize import sanitize_proposal_html


@dataclass
class GenerationInput:
    client_name: str
    project_description: str
    scope: str
    pricing: str
    tone: str


class ProposalGenerator(Protocol):
    def generate(self, data: GenerationInput) -> str: ...


class OpenAIProposalGenerator:
    def __init__(self, model: str | None = None):
        self.model = model or os.environ.get("OPENAI_MODEL", "gpt-4o-mini")
        api_key = (
            os.environ.get("OPENAI_API_KEY", "").strip()
            or os.environ.get("OPENAI_KEY", "").strip()
        )
        self._client = OpenAI(api_key=api_key) if api_key else None

    def generate(self, data: GenerationInput) -> str:
        if not self._client:
            return _fallback_html(data)
        user_content = PROPOSAL_USER_TEMPLATE.format(
            tone=data.tone or "professional and confident",
            client_name=data.client_name or "Client",
            project_description=data.project_description or "Not specified",
            scope=data.scope or "As discussed",
            pricing=data.pricing or "To be finalized",
        )
        response = self._client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": PROPOSAL_SYSTEM_PROMPT},
                {"role": "user", "content": user_content},
            ],
            temperature=0.6,
            max_tokens=4096,
        )
        raw = (response.choices[0].message.content or "").strip()
        raw = raw.removeprefix("```html").removeprefix("```").removesuffix("```").strip()
        return sanitize_proposal_html(raw)


def _fallback_html(data: GenerationInput) -> str:
    tone = data.tone or "professional"
    return sanitize_proposal_html(
        f"""
<h2>Introduction</h2>
<p>Thank you for considering our work with <strong>{data.client_name or "your team"}</strong>.
This proposal outlines how we will deliver <strong>{data.project_description or "your project"}</strong>
with a {tone} tone and clear accountability.</p>
<h2>Scope of Work</h2>
<p>{data.scope or "We will collaborate to define detailed deliverables during kickoff."}</p>
<h2>Timeline</h2>
<p>We propose phased milestones with weekly checkpoints, subject to scope confirmation.</p>
<h2>Pricing</h2>
<p>{data.pricing or "Investment will be finalized after scope sign-off."}</p>
<h2>Closing</h2>
<p>We are excited to move forward. Please reply with any questions or required adjustments.</p>
"""
    )
