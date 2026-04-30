import nh3


def sanitize_proposal_html(html: str) -> str:
    if not html:
        return ""
    return nh3.clean(
        html,
        attributes={
            "a": {"href", "title", "target", "rel"},
            "img": {"src", "alt", "title", "width", "height"},
            "*": {"class", "id"},
        },
        link_rel=None,
        url_schemes={"http", "https", "mailto", "data"},
        tags={
            "p",
            "br",
            "strong",
            "b",
            "em",
            "i",
            "u",
            "s",
            "h1",
            "h2",
            "h3",
            "ul",
            "ol",
            "li",
            "blockquote",
            "a",
            "code",
            "pre",
            "hr",
        },
    )
