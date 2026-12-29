"""Generate the static route entry points for GitHub Pages."""
from pathlib import Path

root = Path(__file__).resolve().parent
template = (root / "index.html").read_text(encoding="utf-8")
routes = ["it", "orders", "finish", "developing", "privacy", "terms"]
routes += ["it/" + name for name in ["orders", "finish", "developing", "privacy", "terms"]]

for route in routes:
    directory = root / route
    directory.mkdir(parents=True, exist_ok=True)
    prefix = "../" * len(Path(route).parts)
    html = template.replace("./styles.css", prefix + "styles.css")
    html = html.replace("./app.js", prefix + "app.js")
    (directory / "index.html").write_text(html, encoding="utf-8")

print(f"Generated {len(routes)} static pages.")
