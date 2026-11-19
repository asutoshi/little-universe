"""Headless browser smoke test for Birthday Universe v7, with simulated midnight."""
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'index.html').read_text()
html=html.replace('<link rel="stylesheet" href="styles.css" />',f'<style>{(ROOT/"styles.css").read_text()}</style>')
html=html.replace('<script defer src="content.js"></script>','').replace('<script defer src="app.js"></script>','')
html=html.replace('<link rel="preconnect" href="https://fonts.googleapis.com" />','').replace('<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />','')
html=html.replace('<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />','')
js=(ROOT/'app.js').read_text()
content=(ROOT/'content.js').read_text()
audio_stub='''window.Audio = class {
  constructor(url){this.src=url;this.dataset={};this.volume=1;this.paused=true;this.currentTime=0;this.loop=false;}
  play(){this.paused=false;return Promise.resolve();}
  pause(){this.paused=true;}
};'''
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-gpu'])
 for label,viewport in [('desktop',{'width':1440,'height':900}),('mobile',{'width':390,'height':844})]:
  for preview in (False,True):
   page=browser.new_page(viewport=viewport,device_scale_factor=1, reduced_motion='reduce')
   errors=[]
   page.on('pageerror',lambda e: errors.append(str(e)))
   page.set_content(html,wait_until='domcontentloaded')
   page.add_script_tag(content=audio_stub)
   page.add_script_tag(content=content)
   effective=js.replace("const PREVIEW = new URLSearchParams(location.search).get('preview') === '1';",f'const PREVIEW = {str(preview).lower()};')
   page.add_script_tag(content=effective)
   page.wait_for_timeout(140)
   if not preview:
    assert page.locator('#gate').is_visible(),'countdown gate absent'
    assert page.locator('#welcome').is_hidden(),'welcome should be hidden'
    assert page.locator('#days').inner_text().strip().isdigit()
    page.screenshot(path=str(ROOT/f'preview-v4-{label}-countdown.png'),full_page=True)
   else:
    assert page.locator('#welcome').is_visible(),'welcome missing'
    page.locator('#tinySecret').click();page.locator('#tinySecret').click();page.locator('#tinySecret').click()
    assert 'LibiChibi' in page.locator('#toast').inner_text()
    page.locator('[data-go="universe"]').first.click()
    assert page.locator('#universe').is_visible()
    assert page.locator('#finalePortal').is_disabled(),'finale should be locked'
    assert '0 / 4' in page.locator('#visitedCount').inner_text()
    page.locator('button[data-go="constellation"]').click()
    assert page.locator('#constellation').is_visible()
    assert page.locator('#labdiEasterEgg').is_visible()
    page.locator('#labdiReveal').click()
    assert page.locator('#labdiNote').is_visible()
    assert 'Rabdi' in page.locator('#labdiNote').inner_text()
    page.locator('button[data-memory="1"]').click()
    assert 'out of nowhere' in page.locator('#memoryBody').inner_text()
    assert 'over text' in page.locator('#memoryBody').inner_text()
    assert page.locator('#oldMessage').is_visible()
    assert page.locator('#messageReveal').is_hidden()
    page.locator('#messageOpen').click()
    assert page.locator('#messageReveal').is_visible()
    assert 'confessed first' in page.locator('#messageReveal').inner_text()
    assert '25 OCTOBER 2024' in page.locator('#memoryDate').inner_text()
    assert 'A REAL MOMENT' in page.locator('#memoryPlaceholderTag').inner_text()
    page.locator('#toast').evaluate('(el)=>el.hidden=true')
    page.screenshot(path=str(ROOT/f'preview-v6-{label}-confession.png'),full_page=True)
    page.locator('button[data-memory="2"]').click()
    assert '11 NOVEMBER 2024' in page.locator('#memoryDate').inner_text()
    assert 'uniforms' in page.locator('#memoryBody').inner_text()
    assert page.locator('#memoryVignette').is_visible()
    page.locator('#vignetteAction').click()
    assert 'holding hands' in page.locator('#vignetteReveal').inner_text()
    page.screenshot(path=str(ROOT/f'preview-v7-{label}-birthday-walk.png'),full_page=True)
    page.locator('button[data-memory="3"]').click()
    assert 'FEBRUARY 2025' in page.locator('#memoryDate').inner_text()
    assert 'video call' in page.locator('#memoryBody').inner_text()
    assert page.locator('#vignetteReveal').is_hidden()
    page.locator('#vignetteAction').click()
    assert 'quiet hours' not in page.locator('#vignetteReveal').inner_text() or page.locator('#vignetteReveal').is_visible()
    page.screenshot(path=str(ROOT/f'preview-v7-{label}-study-call.png'),full_page=True)
    page.locator('button[data-memory="4"]').click()
    assert 'LibiChibi' in page.locator('#memoryTitle').inner_text()
    page.locator('#vignetteAction').click()
    assert 'LibiChibi effect' in page.locator('#vignetteReveal').inner_text()
    page.locator('button[data-memory="5"]').click()
    assert 'same college' in page.locator('#memoryBody').inner_text()
    assert 'future holds' in page.locator('#memoryBody').inner_text()
    assert page.locator('#vignetteAction').is_visible()
    page.locator('#vignetteAction').click()
    assert page.locator('#memoryVignette').get_attribute('class').find('revealed')!=-1
    assert 'same campus' in page.locator('#vignetteReveal').inner_text()
    page.screenshot(path=str(ROOT/f'preview-v7-{label}-next-chapter.png'),full_page=True)
    page.locator('button[data-memory="1"]').click()
    assert page.locator('#memoryVignette').is_hidden()
    assert page.locator('#oldMessage').is_visible()
    page.locator('button[data-memory="0"]').click()
    page.locator('#labdiReveal').click()
    page.locator('#constellation .back-link[data-go="universe"]').click()
    page.locator('button[data-go="arcade"]').click()
    page.locator('#startCatch').click()
    assert page.locator('.falling-heart').count()>0
    page.locator('#resetMatch').click()
    assert page.locator('.match-card').count()==12
    page.locator('.match-card').nth(0).click()
    assert page.locator('.match-card').nth(0).inner_text()!='✧'
    page.locator('#arcade .back-link[data-go="universe"]').click()
    page.locator('button[data-go="letter"]').click()
    page.locator('#letterToggle').click()
    assert 'SAMPLE LETTER' in page.locator('#letterRead').inner_text()
    page.locator('#letter .back-link[data-go="universe"]').click()
    page.locator('button[data-go="garden"]').click()
    page.locator('#plantWish').click()
    assert '1 wish planted' in page.locator('#gardenCounter').inner_text()
    page.locator('#garden .back-link[data-go="universe"]').click()
    assert page.locator('#finalePortal').is_enabled(),'finale should unlock after all 4 worlds'
    assert '4 / 4' in page.locator('#visitedCount').inner_text()
    page.locator('#finalePortal').click()
    assert page.locator('#finale').is_visible()
    page.locator('#lightStars').click()
    assert page.locator('.birthday-light').count()==18
    assert 'Laiba' in page.locator('#finaleMessage').inner_text()
    page.locator('#toast').evaluate('(el)=>el.hidden=true')
    page.screenshot(path=str(ROOT/f'preview-v4-{label}-finale.png'),full_page=True)
    page.locator('#audioToggle').click()
    assert page.locator('#audioToggle').get_attribute('aria-pressed')=='true'
   scroll=page.evaluate('({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth})')
   assert scroll['sw']<=scroll['cw']+1,('horizontal overflow',scroll)
   assert not errors,errors
   print(label,'preview' if preview else 'gate','PASS',scroll)
   page.close()
 page=browser.new_page()
 page.set_content(html,wait_until='domcontentloaded')
 page.evaluate("Date.now = () => new Date('2027-03-21T00:00:01+05:30').getTime()")
 page.add_script_tag(content=content)
 page.add_script_tag(content=js)
 assert page.locator('#welcome').is_visible(),'timed unlock failed'
 assert page.locator('#gate').is_hidden(),'gate visible after unlock'
 print('midnight unlock PASS')
 browser.close()
