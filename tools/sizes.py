from preview import browser, root, sync_playwright
from PIL import Image, ImageStat
from io import BytesIO

with sync_playwright() as pl:
    b=browser(pl)
    for w,h in [(1280,720),(1366,768),(2560,1080),(1024,768),(844,390),(390,844)]:
        p=b.new_page(viewport=dict(width=w,height=h),has_touch=w<1000)
        p.goto((root/'game/index.html').as_uri())
        p.wait_for_timeout(520)
        rect=p.locator('#stage').bounding_box()
        assert rect['x']>=-1 and rect['y']>=-1 and rect['width']<=w+1 and rect['height']<=h+1
        box=tuple(round(n) for n in [rect['x'],rect['y'],rect['x']+rect['width'],rect['y']+rect['height']])
        def check(mode):
            frame=Image.open(BytesIO(p.screenshot())).crop(box)
            assert min(ImageStat.Stat(frame).stddev[:3])>32
            assert p.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth)')
            frame.save(root/'studio'/f'{mode}-{w}x{h}.png')
        check('home')
        p.locator('[data-act="write"]').click()
        p.locator('#translation').fill("I am coming on a horse.")
        p.locator('#handIn').click()
        p.wait_for_selector('.myLine mark')
        check('writing')
        p.locator('[data-act="inkLeave"]').click()
        start=p.locator('[data-act="start"]')
        if w<1000:start.tap()
        else:start.click()
        p.wait_for_selector('.sheet')
        check('play')
        p.evaluate("takeOff()")
        p.wait_for_timeout(100)
        x=p.locator('.lane b').first.bounding_box()['x']
        p.wait_for_timeout(260)
        assert p.locator('.lane b').first.bounding_box()['x']<x
        check('flight')
        p.close()
        print('PASS',w,h)
    b.close()
