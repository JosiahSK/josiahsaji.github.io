import asyncio
import json
import os
import shutil
import subprocess
import time
from http.server import HTTPServer, SimpleHTTPRequestHandler
import threading
import urllib.request
import websockets

DIST_DIR = os.path.abspath('dist')
EDGE_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
USER_DATA_DIR = os.path.abspath('scratch/edge_prod_capture')
PORT = 5188
CDP_PORT = 9224

class QuietHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIST_DIR, **kwargs)
    def log_message(self, format, *args):
        pass

def start_server():
    server = HTTPServer(('127.0.0.1', PORT), QuietHandler)
    t = threading.Thread(target=server.serve_forever, daemon=True)
    t.start()
    return server

async def send_cdp(ws, method, params=None, msg_id=[1]):
    mid = msg_id[0]
    msg_id[0] += 1
    msg = {"id": mid, "method": method, "params": params or {}}
    await ws.send(json.dumps(msg))
    while True:
        resp = json.loads(await ws.recv())
        if resp.get("id") == mid:
            return resp

async def capture():
    server = start_server()
    print("Static server started on port", PORT)

    if os.path.exists(USER_DATA_DIR):
        shutil.rmtree(USER_DATA_DIR, ignore_errors=True)
    os.makedirs(USER_DATA_DIR, exist_ok=True)

    edge_proc = subprocess.Popen([
        EDGE_PATH,
        f"--remote-debugging-port={CDP_PORT}",
        f"--user-data-dir={USER_DATA_DIR}",
        "--no-first-run",
        "--no-default-browser-check",
        "--headless=new",
        "--disable-gpu",
        "--window-size=1440,900",
        f"http://127.0.0.1:{PORT}/"
    ])

    try:
        await asyncio.sleep(2)
        # Fetch targets
        resp = urllib.request.urlopen(f"http://127.0.0.1:{CDP_PORT}/json").read()
        targets = json.loads(resp)
        page_target = next(t for t in targets if t.get("type") == "page")
        ws_url = page_target["webSocketDebuggerUrl"]

        async with websockets.connect(ws_url, max_size=20*1024*1024) as ws:
            print("Connected to CDP WebSocket")
            await send_cdp(ws, "Page.enable")
            await send_cdp(ws, "Runtime.enable")
            await send_cdp(ws, "Emulation.setDeviceMetricsOverride", {
                "width": 1440,
                "height": 900,
                "deviceScaleFactor": 1,
                "mobile": False
            })

            # Wait for login screen
            await asyncio.sleep(2)

            # Click engineer profile
            print("Logging in as Engineer...")
            await send_cdp(ws, "Runtime.evaluate", {
                "expression": """
                const btn = document.querySelector('.login-user-button[data-profile="engineer"]') || document.querySelector('.login-user-button');
                if (btn) btn.click();
                """
            })

            # Wait for login transition and desktop reveal
            print("Waiting for desktop reveal...")
            await asyncio.sleep(3.5)

            os.makedirs("docs/screenshots", exist_ok=True)

            # 1. Desktop screenshot (public release with vector SVG wallpaper)
            print("Capturing public_release_xp_desktop.png...")
            shot = await send_cdp(ws, "Page.captureScreenshot", {"format": "png"})
            import base64
            with open("docs/screenshots/public_release_xp_desktop.png", "wb") as f:
                f.write(base64.b64decode(shot["result"]["data"]))

            # 2. Open Recruiter Mode
            print("Opening Recruiter Mode...")
            await send_cdp(ws, "Runtime.evaluate", {
                "expression": """
                const icon = Array.from(document.querySelectorAll('.desktop-icon')).find(el => el.textContent.includes('Recruiter') || el.textContent.includes('Dossier'));
                if (icon) {
                    icon.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
                } else {
                    const btn = document.querySelector('.start-button');
                    if (btn) btn.click();
                }
                """
            })
            await asyncio.sleep(1.5)

            print("Capturing public_release_recruiter_mode.png...")
            shot2 = await send_cdp(ws, "Page.captureScreenshot", {"format": "png"})
            with open("docs/screenshots/public_release_recruiter_mode.png", "wb") as f:
                f.write(base64.b64decode(shot2["result"]["data"]))

            # 3. Open Projects Application & go to Tilling Robot detail
            print("Opening Projects Application...")
            await send_cdp(ws, "Runtime.evaluate", {
                "expression": """
                const projIcon = Array.from(document.querySelectorAll('.desktop-icon')).find(el => el.textContent.includes('Projects') || el.textContent.includes('Robotics'));
                if (projIcon) {
                    projIcon.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
                }
                """
            })
            await asyncio.sleep(1.5)

            # Click on Agricultural Tilling Robot
            print("Navigating to Agricultural Tilling Robot...")
            await send_cdp(ws, "Runtime.evaluate", {
                "expression": """
                const cards = Array.from(document.querySelectorAll('.project-card, .project-card-interactive, [data-project-slug="tilling-robot"]'));
                const tilling = cards.find(c => c.textContent.includes('Tilling') || c.getAttribute('data-project-slug') === 'tilling-robot');
                if (tilling) {
                    const btn = tilling.querySelector('button, a') || tilling;
                    btn.click();
                }
                """
            })
            await asyncio.sleep(1.5)

            print("Capturing public_release_tilling_video.png...")
            shot3 = await send_cdp(ws, "Page.captureScreenshot", {"format": "png"})
            with open("docs/screenshots/public_release_tilling_video.png", "wb") as f:
                f.write(base64.b64decode(shot3["result"]["data"]))

            # 4. Navigate to Quadruped Robot
            print("Navigating to Quadruped Robot...")
            await send_cdp(ws, "Runtime.evaluate", {
                "expression": """
                const backBtn = document.querySelector('.project-detail-back, [aria-label*="Back"]');
                if (backBtn) backBtn.click();
                """
            })
            await asyncio.sleep(1)

            await send_cdp(ws, "Runtime.evaluate", {
                "expression": """
                const cards = Array.from(document.querySelectorAll('.project-card, .project-card-interactive, [data-project-slug="quadruped-robot"]'));
                const quad = cards.find(c => c.textContent.includes('Quadruped') || c.getAttribute('data-project-slug') === 'quadruped-robot');
                if (quad) {
                    const btn = quad.querySelector('button, a') || quad;
                    btn.click();
                }
                """
            })
            await asyncio.sleep(1.5)

            print("Capturing public_release_quadruped_gallery.png...")
            shot4 = await send_cdp(ws, "Page.captureScreenshot", {"format": "png"})
            with open("docs/screenshots/public_release_quadruped_gallery.png", "wb") as f:
                f.write(base64.b64decode(shot4["result"]["data"]))

            print("All screenshots successfully captured!")

    finally:
        edge_proc.terminate()
        server.shutdown()
        shutil.rmtree(USER_DATA_DIR, ignore_errors=True)

if __name__ == "__main__":
    asyncio.run(capture())
