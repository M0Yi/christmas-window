"""Build the single-file offline window using only the Python standard library."""

import argparse
import base64
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web"
ART = ROOT / "chalet" / "assets"
OUTPUT = ROOT / "index.html"
RATE, SECONDS = 48_000, 36
FRAMES = RATE * SECONDS
FRAME_BYTES = 4  # stereo, signed 16-bit little-endian PCM


def b64(data):
    return base64.b64encode(data).decode("ascii")


def read_pcm(name):
    path = ART / f"{name}.wav"
    with wave.open(str(path), "rb") as track:
        layout = (track.getnchannels(), track.getsampwidth(), track.getframerate())
        if layout != (2, 2, RATE) or track.getnframes() != FRAMES:
            raise ValueError(f"{path.name} must be {SECONDS} s, 48 kHz, stereo PCM16")
        raw = track.readframes(FRAMES)
    if len(raw) != FRAMES * FRAME_BYTES:
        raise ValueError(f"{path.name} is truncated")
    return raw


def trim_silence(raw):
    """Skip only complete zero frames. Restore the offset in the Web Audio buffer."""
    offset = (len(raw) - len(raw.lstrip(b"\0"))) // FRAME_BYTES
    stop = (len(raw.rstrip(b"\0")) + FRAME_BYTES - 1) // FRAME_BYTES
    if offset >= stop:
        return 0, b""
    return offset, raw[offset * FRAME_BYTES : stop * FRAME_BYTES]


def player_template(media):
    html = (WEB / "template.html").read_text(encoding="utf-8")
    files = {
        "STYLE": WEB / "style.css",
        "FLIGHT": ART / "flight.js",
        "WINTER": ART / "winter.js",
        "PLAYER": WEB / "player.js",
        "MEDIA": WEB / media,
    }
    for marker, file in files.items():
        token = f"/*@@{marker}@@*/"
        if html.count(token) != 1:
            raise ValueError(f"Template must contain exactly one {token}")
        html = html.replace(token, file.read_text(encoding="utf-8"))

    return html


def compile_window():
    html = player_template("pcm.js")
    offset, sleigh = trim_silence(read_pcm("sleigh"))
    html = html.replace("'@@OFFSET@@'", str(offset))
    html = html.replace("@@SLEIGH@@", b64(sleigh))
    html = html.replace("@@SCORE@@", b64(read_pcm("score")))
    html = html.replace("@@HEARTH@@", b64(read_pcm("hearth")))
    html = html.replace("@@BACKGROUND@@", "data:image/png;base64," + b64((ART / "chalet.png").read_bytes()))
    return finish(html)


def finish(html):
    if "@@" in html:
        raise ValueError("Unresolved template marker")
    license_text = (ROOT / "LICENSE").read_text(encoding="utf-8")
    return html.replace("<!doctype html>", "<!doctype html>\n<!--\n" + license_text + "-->", 1)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="compare with the shipped player")
    args = parser.parse_args()
    page = compile_window().encode("utf-8")
    if args.check:
        if not OUTPUT.exists() or OUTPUT.read_bytes() != page:
            raise SystemExit("index.html is out of date. Run python3 scripts/build.py")
        print("OK: offline player matches the sources, image and three audio tracks.")
    else:
        OUTPUT.write_bytes(page)
        print(f"Wrote {OUTPUT.name} ({len(page) / 2**20:.1f} MiB)")


if __name__ == "__main__":
    main()
