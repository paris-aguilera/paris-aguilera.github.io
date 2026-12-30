"""Renderiza las animaciones de media/src/*.html a video MP4 (H.264) + póster JPG.

Uso:  python media/src/render.py
Requiere: Python con playwright, Microsoft Edge y ffmpeg en el PATH.
Cada página expone window.render(t) y window.DURATION; se captura cuadro a cuadro (determinista).
"""
import pathlib
import shutil
import subprocess
import tempfile

from playwright.sync_api import sync_playwright

SRC = pathlib.Path(__file__).resolve().parent
OUT = SRC.parent
FPS = 30
SCENES = {
    "cucumber-selenium": {"poster_t": 7.9},
    "appium-cucumber": {"poster_t": 7.6},
}


def render_scene(page, name, poster_t):
    page.goto((SRC / f"{name}.html").as_uri() + "?capture")
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(500)
    duration = page.evaluate("window.DURATION")
    frames = int(duration * FPS)
    tmp = pathlib.Path(tempfile.mkdtemp(prefix=f"{name}-"))
    try:
        for i in range(frames):
            page.evaluate(f"window.render({i / FPS})")
            page.screenshot(path=str(tmp / f"f{i:04d}.png"))
        subprocess.run([
            "ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", str(tmp / "f%04d.png"),
            "-vf", "scale=960:540:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-crf", "26",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", str(OUT / f"{name}.mp4"),
        ], check=True)
        page.evaluate(f"window.render({poster_t})")
        page.screenshot(path=str(tmp / "poster.png"))
        subprocess.run([
            "ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp / "poster.png"),
            "-vf", "scale=960:540:flags=lanczos", "-q:v", "4", str(OUT / f"{name}.jpg"),
        ], check=True)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print(f"{name}: {frames} cuadros -> {OUT / (name + '.mp4')}")


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge")
        page = browser.new_page(viewport={"width": 1280, "height": 720})
        for name, cfg in SCENES.items():
            render_scene(page, name, cfg["poster_t"])
        browser.close()


if __name__ == "__main__":
    main()
