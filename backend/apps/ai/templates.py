"""Hardcoded MVP template; swap for DB-driven templates later."""

PROPOSAL_SYSTEM_PROMPT = """You are an expert freelance/agency proposal writer. Write concise, professional copy."""

PROPOSAL_USER_TEMPLATE = """You are a professional proposal writer.

Tone: {tone}

Client: {client_name}
Project: {project_description}
Scope: {scope}
Pricing: {pricing}

Write a structured business proposal using HTML only (no markdown, no code fences). Use these tags only: <h2>, <h3>, <p>, <ul>, <ol>, <li>, <strong>, <em>.

Include sections with <h2> headings for:
- Introduction
- Scope of Work
- Timeline
- Pricing
- Closing

Keep paragraphs short. Be specific to the client's project where details are provided. If pricing is vague, present clear options or ranges professionally."""
