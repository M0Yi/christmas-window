"""Build the static GitHub Pages site in docs/ using cwebp and FFmpeg."""
import argparse
import subprocess
from html import escape

from build import ART, ROOT, WEB, finish, player_template, read_pcm

DOCS = ROOT / "docs"
URL = "https://m0yi.github.io/christmas-window/"


def build(url):
    DOCS.mkdir(exist_ok=True)
    subprocess.run(["cwebp", "-quiet", "-q", "92", "-m", "6", str(ART / "chalet.png"),
                    "-o", str(DOCS / "chalet.webp")], check=True)
    for name in ("hearth", "sleigh", "score"):
        read_pcm(name)  # Check the source format and length.
        subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y",
                        "-i", str(ART / f"{name}.wav"), "-map_metadata", "-1",
                        "-c:a", "libmp3lame", "-b:a", "192k", "-write_xing", "1",
                        str(DOCS / f"{name}.mp3")], check=True)

    head = (WEB / "pages-head.html").read_text(encoding="utf-8").replace("@@URL@@", escape(url))
    html = player_template("online.js").replace("@@BACKGROUND@@", "chalet.webp")
    html = html.replace("  </head>", head + "  </head>")
    html = html.replace("<body>", '<body>\n    <button id="opening" disabled aria-live="polite" onclick="location.reload()">Opening the window…</button>')
    (DOCS / "index.html").write_text(finish(html), encoding="utf-8")
    (DOCS / ".nojekyll").touch()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default=URL, help="public URL used in link previews")
    args = parser.parse_args()
    build(args.url.rstrip("/") + "/")
