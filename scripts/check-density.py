"""Builds nothing: opens demo/dist and checks control heights in all three densities."""
import pathlib
from playwright.sync_api import sync_playwright
url=(pathlib.Path(__file__).resolve().parent.parent/'demo/dist/index.html').as_uri()
want={'ultra':24,'compact':28,'comfortable':32}
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1366,'height':650}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url)
    for d,h in want.items():
        pg.select_option('select[aria-label=Density]',d)
        for page in ['Buttons','Form fields','Badges','Density scope']:
            pg.click(f'aside >> text={page}')
            if page=='Density scope': continue
            bad=pg.eval_on_selector_all('.ab-btn,.ab-input,.ab-check',f'e=>e.map(x=>Math.round(x.getBoundingClientRect().height)).filter(v=>v!=={h} && v!==Math.max(24,{h}))')
            assert not bad,(d,page,bad)
        got=pg.eval_on_selector_all('main [data-density] .ab-btn','e=>e.map(x=>x.getBoundingClientRect().height)')
        assert got==[24,28,32],got
        pg.click('aside >> text=Form fields'); pg.click('text=Save')
        assert pg.is_visible('text=Enter a hostname first')
        pg.screenshot(path=f'/tmp/ab-{d}.png'); print('ok',d)
    pg.reload(); assert pg.input_value('select[aria-label=Density]')=='comfortable'; print('remembered ok; errors',errs)
    b.close()
