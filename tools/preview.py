from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
shots=root/'studio'/'screenshots'
def browser(p):
    shots.mkdir(exist_ok=True,parents=True)
    for exe in [Path(os.getenv('PROGRAMFILES',''))/'Google/Chrome/Application/chrome.exe',Path(p.chromium.executable_path)]:
        if exe.is_file():
            return p.chromium.launch(executable_path=str(exe),args=['--disable-gpu'])
    return p.chromium.launch()

if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        page=b.new_page(viewport=dict(width=1280,height=720))
        page.on('pageerror',lambda err: print(str(err)))
        page.goto((root/'game/index.html').as_uri())
        page.wait_for_timeout(650)
        print(page.locator('body').inner_text()[:200],page.evaluate("Array.from(document.images,i=>i.naturalWidth)"))
        page.screenshot(path=str(root/'studio/menu.png'),animations="disabled")
        b.close()
