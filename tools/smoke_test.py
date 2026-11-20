"""Exercise the static website in Chromium, including its bundled MP3 files."""

from contextlib import contextmanager
from datetime import datetime, timedelta
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PREFIX = '/birthday/'
UNLOCK = datetime.fromisoformat('2027-03-21T00:00:00+05:30')
WORLDS = ('constellation', 'arcade', 'letter', 'garden')
# Keep native playback intact while retaining references to the detached players.
OBSERVE_AUDIO = """
window.players = [];
window.Audio = new Proxy(window.Audio, {
  construct(NativeAudio, args) {
    const audio = Reflect.construct(NativeAudio, args);
    window.players.push(audio);
    return audio;
  }
});
"""


class StaticSite(SimpleHTTPRequestHandler):
    def do_GET(self):
        if not self.path.startswith(PREFIX):
            self.send_error(404)
            return
        self.path = self.path.removeprefix(PREFIX[:-1])
        super().do_GET()

    def log_message(self, format, *args):
        pass


@contextmanager
def serve_site():
    handler = partial(StaticSite, directory=ROOT)
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        thread = Thread(target=server.serve_forever)
        thread.start()
        try:
            yield f'http://127.0.0.1:{server.server_port}{PREFIX}'
        finally:
            server.shutdown()
            thread.join()


def open_page(browser, **options):
    page = browser.new_page(reduced_motion='reduce', **options)
    page.set_default_timeout(5000)
    # Also exercise the layout when the optional web fonts fail to load.
    page.route('https://fonts.googleapis.com/**', lambda route: route.abort())
    return page


def check_layout(page):
    assert page.evaluate(
        "document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1"
    ), f"Horizontal overflow on {page.locator('.screen.active').get_attribute('id')}"


def check_unlock(browser, url):
    before = UNLOCK - timedelta(milliseconds=1)
    for zone in ('Asia/Kolkata', 'UTC', 'America/Los_Angeles'):
        page = open_page(browser, timezone_id=zone, viewport={'width': 320, 'height': 640})
        page.clock.install(time=UNLOCK - timedelta(seconds=5))
        page.clock.pause_at(before)
        page.goto(url)
        expect(page.locator('#gate')).to_be_visible()
        expect(page.locator('#welcome')).to_be_hidden()
        expect(page.locator('#seconds')).to_have_text('01')
        expect(page.locator('#previewFlag')).to_be_hidden()
        check_layout(page)

        page.clock.run_for(1)
        expect(page.locator('#welcomeHeading')).to_be_focused()
        expect(page.locator('#gate')).to_be_hidden()
        assert page.evaluate('Date.now()') == int(UNLOCK.timestamp() * 1000)
        page.reload()
        expect(page.locator('#welcome')).to_be_visible()
        page.clock.run_for(1000)
        page.reload()
        expect(page.locator('#welcome')).to_be_visible()
        page.close()
    print('Midnight IST boundary, already-open tab and direct loads in three time zones PASS')


def activate(locator, touch):
    if touch:
        locator.tap()
    else:
        locator.click()


def enter_world(page, world, touch):
    activate(page.locator(f'#universe [data-go="{world}"]'), touch)
    expect(page.locator(f'#{world} h1')).to_be_focused()
    check_layout(page)


def back_to_hub(page, world, touch):
    activate(page.locator(f'#{world} [data-go="universe"]'), touch)
    expect(page.locator('#universeHeading')).to_be_focused()


def check_memories(page, touch):
    titles = page.evaluate('BIRTHDAY_CONTENT.memories.map(memory => memory.title)')
    assert len(titles) == 6
    expect(page.locator('#memoryTitle')).to_have_text(titles[0])
    expect(page.locator('#memoryBody')).to_have_text(page.evaluate('BIRTHDAY_CONTENT.memories[0].body'))
    for index, title in enumerate(titles):
        star = page.locator(f'.memory-star[data-memory="{index}"]')
        activate(star, touch)
        expect(star).to_have_attribute('aria-pressed', 'true')
        expect(page.locator('.memory-star[aria-pressed="true"]')).to_have_count(1)
        expect(page.locator('#memoryTitle')).to_have_text(title)
        if index == 0:
            action, reveal = '#labdiReveal', '#labdiNote'
        elif index == 1:
            action, reveal = '#messageOpen', '#messageReveal'
            expect(page.locator('#memoryDate')).to_have_text('25 OCTOBER 2024')
        else:
            action, reveal = '#vignetteAction', '#vignetteReveal'
        expect(page.locator(reveal)).to_be_hidden()
        activate(page.locator(action), touch)
        expect(page.locator(action)).to_have_attribute('aria-expanded', 'true')
        expect(page.locator(reveal)).to_be_visible()
        expect(page.locator(reveal)).not_to_be_empty()
        check_layout(page)
        activate(page.locator(action), touch)
        expect(page.locator(reveal)).to_be_hidden()

    activate(page.locator('#memoryNext'), touch)
    expect(page.locator('#memoryTitle')).to_have_text(titles[0])
    activate(page.locator('#memoryPrevious'), touch)
    expect(page.locator('#memoryTitle')).to_have_text(titles[-1])
    expect(page.locator('#vignetteReveal')).to_be_hidden()


def check_heart_game(page, touch):
    page.emulate_media(reduced_motion='no-preference')
    start = page.locator('#startCatch')
    activate(start, touch)
    page.locator('#catchField').scroll_into_view_if_needed()
    heart_point = page.wait_for_function("""() => {
      const field = document.querySelector('#catchField').getBoundingClientRect();
      for (const heart of document.querySelectorAll('.falling-heart')) {
        const rect = heart.getBoundingClientRect();
        const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
        if (rect.top >= field.top && rect.bottom <= field.bottom
            && document.elementFromPoint(x, y) === heart) return {x, y};
      }
    }""").json_value()
    if touch:
        page.touchscreen.tap(**heart_point)
    else:
        page.mouse.click(**heart_point)
    expect(page.locator('#heartScore')).to_have_text('1')
    page.clock.fast_forward(21_000)
    expect(page.locator('#heartTime')).to_have_text('0s')
    expect(page.locator('#catchStatus')).to_contain_text('you caught 1 heart', ignore_case=True)
    expect(page.locator('.falling-heart')).to_have_count(0)

    start.press('Enter')
    focused = page.locator('.falling-heart:focus')
    expect(focused).to_have_count(1)
    page.keyboard.press('Space')
    expect(page.locator('#heartScore')).to_have_text('1')
    page.clock.fast_forward(21_000)
    expect(start).to_be_focused()
    page.emulate_media(reduced_motion='reduce')


def check_memory_match(page, touch):
    cards = page.locator('.match-card')
    expect(cards).to_have_count(12)
    unmatched = {}
    for index in range(0, 12, 2):
        first, second = cards.nth(index), cards.nth(index + 1)
        activate(first, touch)
        first_symbol = first.inner_text()
        activate(second, touch)
        second_symbol = second.inner_text()
        if first_symbol != second_symbol:
            unmatched.setdefault(first_symbol, []).append(index)
            unmatched.setdefault(second_symbol, []).append(index + 1)
            expect(first).to_have_text('✧')
            expect(second).to_have_text('✧')
        else:
            expect(second).to_be_disabled()

    for first, second in unmatched.values():
        activate(cards.nth(first), touch)
        cards.nth(second).press('Enter')
        expect(cards.nth(second)).to_be_disabled()
    expect(page.locator('#pairScore')).to_have_text('6 / 6')
    expect(page.locator('#matchStatus')).to_contain_text('All six pairs found')
    expect(page.locator('#toast')).to_contain_text('found its match')

    # Put the pairs in a known order to reset during an outstanding mismatch.
    page.evaluate('Math.random = () => .999')
    activate(page.locator('#resetMatch'), touch)
    activate(cards.nth(0), touch)
    activate(cards.nth(2), touch)
    expect(page.locator('#matchStatus')).to_contain_text('Try another pair')
    activate(page.locator('#resetMatch'), touch)
    activate(cards.nth(0), touch)
    page.clock.fast_forward(1000)
    expect(cards.nth(0)).not_to_have_text('✧')
    expect(page.locator('#moveScore')).to_have_text('0')


def check_experience(browser, url, width, height, touch):
    page = open_page(browser, viewport={'width': width, 'height': height},
                     is_mobile=touch, has_touch=touch)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.clock.install()
    page.goto(url + '?preview=1')
    expect(page.locator('#previewFlag')).to_be_visible()
    check_layout(page)

    for clue in ('a little secret', 'one more sparkle', 'LibiChibi', 'a little secret'):
        activate(page.locator('#tinySecret'), touch)
        expect(page.locator('#toast')).to_contain_text(clue, ignore_case=True)
    page.clock.fast_forward(3300)
    expect(page.locator('#toast')).to_be_empty()

    activate(page.locator('#welcome [data-go="universe"]'), touch)
    expect(page.locator('#universeHeading')).to_be_focused()
    expect(page.locator('#finalePortal')).to_be_disabled()
    check_layout(page)

    enter_world(page, 'constellation', touch)
    check_memories(page, touch)
    back_to_hub(page, 'constellation', touch)
    expect(page.locator('#visitedCount')).to_have_text('1 / 4 discovered')

    enter_world(page, 'arcade', touch)
    check_heart_game(page, touch)
    check_memory_match(page, touch)
    activate(page.locator('#startCatch'), touch)
    back_to_hub(page, 'arcade', touch)
    expect(page.locator('.falling-heart')).to_have_count(0)

    enter_world(page, 'letter', touch)
    activate(page.locator('#letterToggle'), touch)
    letter = page.locator('#letterRead')
    expect(letter.locator('h2')).to_have_text("HAPPYYYY 18TH BIRTHDAYYY LAIBAAAA 😭❤️❤️")
    paragraphs = page.evaluate('BIRTHDAY_CONTENT.letter.paragraphs.map(line => line.emphasis ?? line)')
    expect(letter.locator('p')).to_have_text(paragraphs)
    expect(letter.locator('p strong')).to_have_text("I LOVEEE YOUUU SO SO MUCHHH ❤️❤️")
    expect(letter.locator('p').last).to_have_text("Now go enjoy being 18, old woman 💀")
    expect(letter.locator('.placeholder-tag')).to_have_count(0)
    expect(page.locator('#letterRead h2')).to_be_focused()
    check_layout(page)
    activate(page.locator('#letterToggle'), touch)
    expect(page.locator('#letterRead')).to_be_hidden()
    back_to_hub(page, 'letter', touch)
    expect(page.locator('#finalePortal')).to_be_disabled()

    enter_world(page, 'garden', touch)
    garden = page.locator('#gardenStage')
    if touch:
        garden.tap(position={'x': 125, 'y': 260})
    else:
        garden.click(position={'x': 125, 'y': 260})
    expect(page.locator('#gardenCounter')).to_have_text('1 wish planted')
    wishes = page.evaluate('BIRTHDAY_CONTENT.wishes')
    for wish in wishes[1:] + wishes[:1]:
        page.locator('#plantWish').press('Enter')
        expect(page.locator('#gardenMessage')).to_have_text(wish)
    activate(page.locator('#clearGarden'), touch)
    expect(page.locator('.planted-flower')).to_have_count(0)
    expect(page.locator('#gardenCounter')).to_have_text('0 wishes planted')
    back_to_hub(page, 'garden', touch)

    expect(page.locator('#visitedCount')).to_have_text('4 / 4 discovered')
    activate(page.locator('#finalePortal'), touch)
    expect(page.locator('#finaleHeading')).to_be_focused()
    page.emulate_media(reduced_motion='no-preference')
    page.locator('#lightStars').press('Enter')
    expect(page.locator('#lightStars')).to_be_focused()
    expect(page.locator('#lightStars')).to_be_disabled()
    expect(page.locator('.birthday-light')).to_have_count(18)
    expect(page.locator('#finaleMessage')).to_have_text(page.evaluate('BIRTHDAY_CONTENT.finaleMessage'))
    photo = page.locator('#onePhotoSecret')
    expect(photo).to_be_visible()
    asset = ROOT / 'assets/photos/our-one-photograph.jpg'
    assert asset.is_file(), 'Approved photo needs to be uploaded to assets/photos/our-one-photograph.jpg'
    activate(page.locator('#onePhotoToggle'), touch)
    expect(page.locator('#onePhotoCard')).to_be_visible()
    expect(page.locator('#onePhotoToggle')).to_have_attribute('aria-expanded', 'true')
    expect(page.locator('#onePhotoCaption')).to_have_text('We don’t have many pictures together, but this one is special to me.')
    assert page.locator('#onePhotoImage').evaluate('(image) => image.complete && image.naturalWidth > 0')
    assert page.locator('#onePhotoImage').get_attribute('src') == 'assets/photos/our-one-photograph.jpg'
    check_layout(page)
    activate(page.locator('#onePhotoToggle'), touch)
    expect(page.locator('#onePhotoCard')).to_be_hidden()
    page.emulate_media(reduced_motion='reduce')
    activate(page.locator('#lightStars'), touch)
    expect(page.locator('.birthday-light')).to_have_count(18)

    page.reload()
    activate(page.locator('#welcome [data-go="universe"]'), touch)
    expect(page.locator('#finalePortal')).to_be_enabled()
    assert not errors, errors
    page.close()
    print(f'{width}×{height} full site, all stars, games, Easter eggs and finale PASS')


def wait_for_track(page, file):
    page.wait_for_function(
        """file => {
          const playing = players.filter(audio => !audio.paused);
          return playing.length === 1 && playing[0].dataset.track === file
            && playing[0].readyState >= 2 && playing[0].currentTime > .1
            && playing[0].volume >= .6;
        }""", arg=file,
    )


def check_audio(browser, url):
    page = open_page(browser)
    page.add_init_script(OBSERVE_AUDIO)
    page.clock.set_fixed_time(UNLOCK - timedelta(seconds=10))
    page.goto(url)
    assert page.evaluate('players.length') == 0
    toggle = page.locator('#audioToggle')
    toggle.click()
    wait_for_track(page, 'countdown')

    page.clock.set_fixed_time(UNLOCK)
    expect(page.locator('#welcome')).to_be_visible()
    page.wait_for_function("""() => {
      const playing = players.filter(audio => !audio.paused && audio.volume > .05);
      return playing.length === 2 && playing.every(audio => audio.currentTime > 0);
    }""")
    wait_for_track(page, 'welcome')
    page.locator('#welcome [data-go="universe"]').click()
    assert page.evaluate('players.length') == 2, 'Welcome track restarted at the hub'

    for world in WORLDS:
        enter_world(page, world, touch=False)
        wait_for_track(page, world)
        back_to_hub(page, world, touch=False)
    activate(page.locator('#finalePortal'), touch=False)
    wait_for_track(page, 'welcome')

    page.evaluate("() => { audioToggle.click(); audioToggle.click(); }")
    wait_for_track(page, 'welcome')
    toggle.click()
    expect(toggle).to_have_attribute('aria-pressed', 'false')
    page.wait_for_function('players.every(audio => audio.paused)')

    toggle.click()
    wait_for_track(page, 'welcome')
    back_to_hub(page, 'finale', touch=False)
    page.route('**/arcade.mp3', lambda route: route.abort())
    enter_world(page, 'arcade', touch=False)
    expect(toggle).to_have_attribute('aria-pressed', 'false')
    expect(page.locator('#toast')).to_contain_text('Tap sound to try again')
    page.wait_for_function('players.every(audio => audio.paused)')
    page.unroute('**/arcade.mp3')
    toggle.click()
    wait_for_track(page, 'arcade')
    page.close()
    print('Six native MP3 tracks, midnight transition, mute and failed-load recovery PASS')


def check_saved_progress(browser, url):
    page = open_page(browser)
    for value in ('invalid JSON', 'null', '{}'):
        page.goto(url + '?preview=1')
        page.evaluate("value => localStorage.setItem('little-universe-visited-v4', value)", value)
        page.reload()
        page.locator('#welcome [data-go="universe"]').click()
        expect(page.locator('#visitedCount')).to_have_text('0 / 4 discovered')
    page.close()
    print('Invalid saved progress recovery PASS')


if __name__ == '__main__':
    with serve_site() as site, sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=which('chromium'), ignore_default_args=['--mute-audio']
        )
        check_unlock(browser, site)
        check_experience(browser, site, 1440, 900, touch=False)
        check_experience(browser, site, 390, 844, touch=True)
        check_audio(browser, site)
        check_saved_progress(browser, site)
        browser.close()
