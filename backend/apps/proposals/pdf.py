from io import BytesIO

from xhtml2pdf import pisa


def proposal_html_to_pdf(html_fragment: str) -> bytes:
    wrapped = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<style>
  body {{ font-family: DejaVu Sans, Helvetica, Arial, sans-serif; font-size: 12px; color: #111827; line-height: 1.6; }}
  h1 {{ font-size: 22px; margin: 1em 0 0.5em; }}
  h2 {{ font-size: 16px; margin: 1em 0 0.4em; }}
  h3 {{ font-size: 14px; margin: 1em 0 0.3em; }}
  ul, ol {{ margin: 0.5em 0 0.5em 1.2em; }}
  p {{ margin: 0.5em 0; }}
  a {{ color: #4f46e5; }}
</style>
</head>
<body>{html_fragment}</body>
</html>"""
    out = BytesIO()
    pisa_status = pisa.CreatePDF(wrapped, dest=out, encoding="utf-8")
    if pisa_status.err:
        raise RuntimeError("PDF generation failed")
    return out.getvalue()
