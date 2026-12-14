"""Exercise the free-writing desk in an isolated local Chromium context."""
from preview import root, browser, shots, sync_playwright
from PIL import Image, ImageStat

def exercise(b):
    p=b.new_page(viewport=dict(width=1920,height=1080),accept_downloads=True)
    p.set_default_timeout(3200)
    issues=[]
    p.on("pageerror",lambda err:issues.append(str(err)))
    p.goto((root/'game/index.html').as_uri())
    def click(k):p.locator('[data-act="'+k+'"]').last.click()
    ev=p.evaluate
    def snap(name):
        p.wait_for_timeout(320)
        path=shots/(name+'.png')
        p.screenshot(path=str(path),animations='disabled')
        im=Image.open(path)
        assert min(ImageStat.Stat(im).stddev[:3])>28
        im.resize((960,540),Image.Resampling.LANCZOS).save(root/'studio'/(name+'.png'))
    try:
        click("write")
        area=p.locator('#translation')
        assert ev("pen.key==='s73'")
        area.press_sequentially("I am coming on a horse.")
        assert area.input_value()=="I am coming on a horse."
        assert ev("!save.mute && !document.fullscreenElement")
        snap("freestyle")
        p.reload()
        click('write')
        assert area.input_value()=="I am coming on a horse."
        area.press('Control+Enter')
        assert '宿管' in p.locator('aside').inner_text()
        snap('roast')
        with p.expect_download() as dl:click('inkPoster')
        dl.value.save_as(str(root/'studio'/'quote.png'))
        assert Image.open(root/'studio'/'quote.png').size==(1080,1200)
        click('inkRewrite')
        area.fill("I'm on my way.")
        click('inkSubmit')
        assert '下班' in p.locator('aside').inner_text()
        assert p.locator('.myLine mark').inner_text()=='on my way'
        snap('revised')
        click('inkHall')
        click('inkRecall:1')
        click('inkHall')
        click('inkReturn')
        assert "on my way" in p.locator('.myLine').inner_text()
        click('inkMode:four')
        p.select_option('#topicPick','4')
        assert ev("pen.key==='p8'")
        area.fill("At the end of each semester, it can be as hard to find a seat in the university library as it is to get a concert ticket.")
        snap('cet4')
        click('inkMode:six')
        p.select_option('#topicPick','2')
        area.fill(ev('taskOf(pen.key).en'))
        snap('cet6')
        click('inkSubmit')
        assert ev("pen.result.count===6")
        assert p.locator('.marginLine').count()>=5
        click('inkLines')
        p.wait_for_timeout(850)
        assert ev("document.querySelector('.markedBody').scrollTop>100")
        snap('notes')
        click('inkMode:short')
        area.fill('<img src=x onerror=alert(1)> i am 汉语')
        click('inkSubmit')
        assert not p.locator('.myLine img,aside img').count()
        click('inkMode:room')
        click('inkPlayers:4')
        click('inkCustom')
        p.locator('#roomTopic').fill("期末了，我的书包每天都去图书馆。")
        click('inkBegin')
        lines=['My bag studies here.','My bag goes to the library every day.','My bag is a full-time student.','I sleep. My bag gets the degree.']
        for i,s in enumerate(lines):
            assert area.input_value()==''
            area.fill(s)
            click('inkSubmit')
            if i!=3:
                assert s not in p.locator('body').inner_text()
                assert s not in ev('localStorage.getItem(STORAGE)')
                click('inkBegin')
        for i in range(4):
            assert '晓燕老师' in p.locator('aside').inner_text()
            assert '我的书包' in p.locator('.proof').inner_text()
            click('inkReveal')
        snap('vote')
        click('inkVote:2')
        assert p.locator('.champ').count()==1
        snap('dorm')
        click('inkChange')
        click('inkBegin')
        p.keyboard.press('Escape')
        click('home')
        click('write')
        errors=ev("""()=>{
          const errors=[];
          for (const q of assignments){
            pickTask(!q.level?'short':q.level===4?'four':'six',-1,q.key);
            for(const el of document.querySelectorAll('header,.paperTop,.examDesk,.original,footer,.inkTabs button')){
              if(el.scrollWidth>el.clientWidth+3||el.scrollHeight>el.clientHeight+3)errors.push([q.key,el.className,el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth])
            }
            $('translation').value=q.en;submitPaper();
            for(const el of document.querySelectorAll('.examDesk,.speech p,.reportHead,footer')){
              if(el.scrollWidth>el.clientWidth+3||el.scrollHeight>el.clientHeight+3)errors.push([q.key,el.className,el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth])
            }
          }
          return errors;
        }""")
        print('layout',len(errors),errors[:8],flush=True)
        assert not errors and not issues
        print('PASS 112 prompts, revision, autosave, input, sealed entries, blind vote, poster, layouts')
    except Exception:
        print('Browser errors',issues,flush=True)
        p.screenshot(path=str(root/'studio'/'writing-error.png'))
        raise
    finally:p.close()

if __name__=='__main__':
    with sync_playwright() as pl:
        b=browser(pl)
        try:exercise(b)
        finally:b.close()
