"""Validate the static site without downloading the application packages."""
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import urlopen


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.links = set()

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key == "id":
                assert value not in self.ids, f"Duplicate ID {value}"
                self.ids.add(value)
            elif key in ("href", "src", "poster"):
                self.links.add(value)


page = Page()
page.feed(Path("index.html").read_text(encoding="utf-8"))
page.close()
assert {"workflow", "download", "features"} <= page.ids
assert {"media/Pulse.R", "media/four-plots.mp4"} <= page.links
for link in page.links:
    if link.startswith("#"):
        assert link[1:] in page.ids, link
    elif not link.startswith("https://"):
        assert Path(link).is_file() and Path(link).stat().st_size, link

repo = "newkor3185-blip/FigureIDE"
downloads = {url for url in page.links if url.startswith(f"https://github.com/{repo}/releases/download/")}
assert len(downloads) >= 5
tags = {url.split("/")[-2] for url in downloads}
assert len(tags) == 1, tags
with urlopen(f"https://api.github.com/repos/{repo}/releases/tags/{tags.pop()}", timeout=30) as response:
    assets = {a["browser_download_url"] for a in json.load(response)["assets"]}
assert not downloads - assets, downloads - assets
print(f"Checked {len(page.links)} links including {len(downloads)} release downloads.")
