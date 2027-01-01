"""Validate the static site without downloading the application packages."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path



class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.links = set()
        self.release = Counter()
        self.labels = 0

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if "data-release" in values:
            assert values["href"] == "https://github.com/newkor3185-blip/FigureIDE/releases/latest"
            self.release[values["data-release"]] += 1
        if "data-version" in values:
            self.labels += 1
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

assert page.release == Counter(notes=2, windows=1, silicon=1, intel=1, linux=1, checksums=1)
assert page.labels == 2
assert Path("release.mjs").is_file()
print("Checked page links and latest-release fallbacks.")
