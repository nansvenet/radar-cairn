"""Contrôle local facultatif. Nécessite Playwright Python et son Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]


def parcours(browser, width):
    context = browser.new_context(viewport={"width": width, "height": 850}, offline=True)
    page = context.new_page()
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto((ROOT / "matrice.html").as_uri())
    page.locator("#example").click()
    for tab in (1, 2):
        page.locator(f'nav [data-tab="{tab}"]').click()
        expect(page.locator(f"#s{tab}")).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
    for used, left in [(120, 14), (140, 34), (100, 6), (120, 14)]:
        page.locator('[data-num="p,1,2"]').fill(str(used))
        expect(page.locator("#res")).to_contain_text(f"Il resterait {left} h par mois")
    with page.expect_download() as downloaded:
        page.locator("#transfer").click()
    export = downloaded.value
    assert export.suggested_filename == "Cairn-Poste.json"
    payload = export.path().read_bytes()
    assert not any(name in payload.decode() for name in ("Léa", "Hugo", "Inès", "Marc"))
    with page.expect_popup() as popup:
        page.locator('#detailLink a[href="besoin.html"]').click()
    diagnostic = popup.value
    diagnostic.on("dialog", lambda dialog: dialog.accept() if dialog.type == "confirm" else dialog.dismiss())
    diagnostic.locator("#file").set_input_files({
        "name": export.suggested_filename, "mimeType": "application/json", "buffer": payload
    })
    expect(diagnostic.locator("#imported")).to_be_visible()
    expect(diagnostic.locator("#lead .metric")).to_have_text(["34 h", "34 h", "14 h"])
    assert not errors, errors
    context.close()
    print(f"{width} px · reprise vérifiée")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width in (360, 1280):
            parcours(browser, width)
        browser.close()
