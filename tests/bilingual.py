"""Exercise a production build without contacting a real Supabase project."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as sp:
    b = sp.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    p = b.new_page(viewport={"width":375,"height":845})
    p.set_default_timeout(4000)
    origin = 'https://lifelekka.netlify.app/'
    p.route("**/*", lambda route: route.fulfill(path='dist/'+(route.request.url[len(origin):] or 'index.html')) if route.request.url.startswith(origin) else route.abort())
    p.add_init_script("""
        window.spoken = []
        window.stops = 0
        Object.defineProperty(window,'speechSynthesis',{value:{
           getVoices:()=>[{lang:'te-IN'},{lang:'en-IN'}],
           cancel:()=>window.stops++,speak:u=>window.spoken.push([u.lang,u.text]),
           removeEventListener:()=>{}
        }})
        window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}}
    """)
    def click(name):
        p.get_by_role("button",name=name,exact=True).first.click()
    def said(language, phrase):
        p.wait_for_function("([lang,phrase]) => window.spoken.at(-1)?.[0]===lang && window.spoken.at(-1)?.[1].includes(phrase)",arg=[language,phrase])
    p.goto(origin)
    p.get_by_text("మళ్లీ స్వాగతం").wait_for()
    assert p.evaluate("window.spoken.length") == 0
    click("సూచనలు వినండి")
    said("te-IN","సంకేతపదం")
    click("నమూనా డైరీ చూడండి")
    said("te-IN","ఖర్చు నమోదు")
    click("దారులు")
    p.locator(".trip").first.click()
    said("te-IN","ఎర్ర బ్యానర్. ఎడమవైపు")
    click("తిరుగు దారి చూపండి")
    said("te-IN","మందుల దుకాణం. ఎడమవైపు")
    click("మూసివేయండి")
    click("ఆంగ్లం")
    said("en-IN","New route")
    p.locator(".trip").first.click()
    said("en-IN","Red banner. Turn left")
    click("Take me back")
    said("en-IN","Medical shop. Turn left")
    stops = p.evaluate("window.stops")
    click("Mute guidance")
    p.wait_for_function("n => window.stops>n",arg=stops)
    count = p.evaluate("window.spoken.length")
    click("Close")
    click("LifeLekka")
    p.get_by_text("Welcome back").wait_for()
    assert p.evaluate("window.spoken.length")==count
    p.reload()
    p.get_by_text("Welcome back").wait_for()
    click("తెలుగు")
    click("నమూనా డైరీ చూడండి")
    click("లెక్క రాయండి")
    p.locator('[name=title]').fill("పాలు")
    p.locator('[name=amount]').fill("15")
    p.locator('[name=account]').select_option('cash')
    click("లెక్క భద్రపరచండి")
    p.get_by_text("₹4,785",exact=True).wait_for()
    click("ఆంగ్లం")
    assert "పాలు" in p.locator(".row").first.inner_text()
    click("LifeLekka")
    p.get_by_text("Welcome back").wait_for()
    print("Bilingual navigation, voice selection, mute, route reversal, persistence and ledger passed")
