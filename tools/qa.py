"""Run end-to-end checks in an isolated local browser, then capture actual gameplay."""
from preview import browser, root, shots, sync_playwright
import json
from PIL import Image
import sys
from pathlib import Path

def run_checks(b):
    p=b.new_page(viewport={'width':1920,'height':1080})
    issues=[]
    p.on('pageerror',lambda err: issues.append(str(err)))
    p.on('console',lambda m: issues.append(m.text) if m.type=='error' else None)
    p.goto((root/'game/index.html').as_uri())
    ev=p.evaluate
    def click(act):
        elem=p.locator('[data-act="'+act+'"]').last
        try:elem.click(timeout=5500)
        except Exception as ex:
            print("Error",act,ev("[page,popup,run?.mode,run?.at,run?.ms]"),issues,flush=True)
            for i in range(3):
                print(elem.bounding_box(),flush=True)
                p.wait_for_timeout(70)
            raise ex
    def snap(name):
        p.wait_for_timeout(310)
        path=shots/(name+'.png')
        p.screenshot(path=str(path),animations='disabled')
        Image.open(path).resize((960,540),Image.Resampling.LANCZOS).save(root/'studio'/(name+'.png'))
    def check(expr):
        if not ev(expr):raise AssertionError((expr,ev('[page,popup,run]'),issues))
    check("bank.length===96 && bank.every((q,i)=>q.id===i&&q.note&&new Set([q.en,q.bad,q.other]).size===3&&(q.kind!=='order'||q.pieces.length===4))")
    p.wait_for_timeout(400)
    snap('home')
    click('settings')
    click('reduce')
    click('close')
    click('shows')
    snap('programmes')
    click('episode:4')
    snap('live')
    check("current().id===48")
    click('ans:'+str(ev("run.options.indexOf(current().en)")))
    snap('explain')
    click('next')
    snap('judge')
    p.keyboard.press("Escape")
    check("popup==='pause'")
    click('settings')
    click('close')
    click('home')
    p.reload()
    click('start')
    check("run.at===1&&run.hits===1&&run.show===4")
    click('aid')
    click('next')
    click('ans:'+str(ev("run.options.indexOf(current().bad)")))
    click('next')
    check("run.life===2&&run.help===1&&save.wrong.length===2&&kind()==='order'")
    click('tile:'+str(ev("run.options.indexOf(current().pieces[0])")))
    snap('order')
    click('undo')
    for i in ev("current().pieces.map(s=>run.options.indexOf(s))"):
        p.keyboard.press(str(i+1))
    p.keyboard.press('Enter')
    check("run.answer?.right===true")
    click('next')
    click('pause')
    click('home')
    click('book')
    snap('notebook')
    click('review')
    ev("""()=>{while(page==='play'){if(kind()==='order'){current().pieces.forEach(s=>tile(run.options.indexOf(s)));respond(0)}else respond(run.options.indexOf(current().en));next()}}""")
    check('save.wrong.length===0 && save.fixed===2')
    click('home')
    click('shows')
    click('episode:0')
    check("popup==='replace'")
    click('replace')
    ev("""()=>{for(let j=0;j<3;j++){respond(kind()==='judge'?Number(run.claim===current().en):run.options.indexOf(current().bad));next()}}""")
    check("page==='end'&&!run.win&&!save.stars[0]&&!save.resume")
    click('home')
    click('rushInfo')
    snap('arcade')
    click('rush')
    p.mouse.move(10,10)
    p.wait_for_timeout(200)
    click('ans:'+str(ev("Number(run.claim===current().en)")))
    check("run.ms<57000 && run.at===1")
    click('pause')
    before=ev("run.ms")
    p.wait_for_timeout(190)
    assert ev("run.ms")==before
    click('close')
    click('ans:'+str(ev('Number(run.claim!==current().en)')))
    snap('rush')
    ev("run.ms=1; lastTick=performance.now()-99;action('ans:'+Number(run.claim!==current().en))")
    p.wait_for_timeout(250)
    check("page==='end' && save.best===1")
    check("document.querySelector('.endbox').textContent.includes(run.lastBite)")
    click('home')
    ev("""()=>{begin('story',[0,1,2,3,4,5],0);respond(run.options.indexOf(current().bad));next();
    while(run.at<4){if(kind()==='order'){current().pieces.forEach(s=>tile(run.options.indexOf(s)));respond(0)}
    else respond(kind()==='judge'?Number(run.claim!==current().en):run.options.indexOf(current().en));next()}}""")
    check('run.life===3 && run.streak===3')
    # Every episode, each type, every feedback panel, and all achievements.
    print('Campaign checks')
    metrics=ev("""()=>{
     const errors=[],seen=[],box=e=>e.getBoundingClientRect();
     const fits=()=>{const sheet=document.querySelector('.sheet'),bottom=box(sheet).bottom;
      for (const el of sheet.querySelectorAll('button,.claim,.prompt,.choice span,.built,.reveal,.reveal p')) {
        if(el.clientHeight && el.scrollHeight>el.clientHeight+3||box(el).bottom>bottom-8||el.clientWidth && el.scrollWidth>el.clientWidth+3)errors.push([current().id,el.className,el.scrollHeight-el.clientHeight,box(el).bottom-bottom]);
      }
     };
     for(let n=0;n<8;n++){
       startStory(n,true);
       while(page==='play'){
         const q=current();seen.push(q.id);fits();
         if(kind()==='order'){q.pieces.forEach(s=>tile(run.options.indexOf(s)));fits();respond(0)}
         else respond(kind()==='judge'?Number(run.claim!==q.en):run.options.indexOf(q.en));
         if(!run.answer?.right)throw Error('incorrect grading '+q.id);
         fits();next()
       }
     }
     return [new Set(seen).size,sumStars(),errors]
    }""")
    print('Unique / stars / layout violations',str(metrics)[:1000])
    assert metrics[:2]==[96,24]
    check("completed()===8 && save.wrong.length===0 && run.newFinal")
    snap('final')
    click('home')
    click('medals')
    snap('medals')
    click('home')
    click('settings')
    click('reduce')
    click('close')
    click('rushInfo')
    click('fly')
    p.keyboard.press('ArrowDown')
    check("run.lane===2")
    p.wait_for_timeout(750)
    snap('air')
    click('pause')
    before=ev('run.elapsed')
    p.wait_for_timeout(200)
    assert ev('run.elapsed')==before
    click('close')
    click('lane:'+str(ev("run.options.indexOf(run.correct)")))
    p.keyboard.press('Space')
    p.wait_for_timeout(350)
    check("run.hits===1 && run.points>100")
    ev("""()=>{while(page==='play'){if(!run.rest)switchLane(run.options.indexOf(run.correct));airborne(6800)}}""")
    check("run.hits===12 && save.air>0 && run.life===3")
    click('fly')
    ev("""()=>{while(page==='play'){if(!run.rest)switchLane((1+run.options.indexOf(run.correct))%3);airborne(6800)}}""")
    check("run.hits===0 && run.life===0 && run.at===3")
    print('Flight game passed')
    print('Browser errors',str(issues)[:500])
    assert not issues and not metrics[2]
    p.close()
if __name__=='__main__':
    with sync_playwright() as pl:
        b=browser(pl)
        try: run_checks(b)
        finally: b.close()
