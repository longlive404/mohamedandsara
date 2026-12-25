# Mohamed & Sara: engagement invitation

Plain HTML, CSS and JavaScript. No framework, no build step.

## Publish

1. Push this folder to the `main` branch of a GitHub repository.
2. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Run the workflow from the **Actions** tab, or push again.

The WhatsApp preview tags in the `<head>` of `index.html` and `ar.html` use the
full address `https://longlive404.github.io/mohamedandsara`. If the site moves to
another address, change it there, or the preview picture will not show.

Share `/` for English and `/ar.html` for Arabic.

## Change something

| What | Where |
| --- | --- |
| Names, date, time, venue, address, map link | `js/config.js` |
| Music and the second it starts from | `assets/audio/music.mp3`, `music` in `js/config.js` |
| English wording | `index.html` |
| Arabic wording | `ar.html` |
| Guestbook form (messages arrive in Formspree) | `action` of the form in both pages |
| Page title and WhatsApp preview text | `<head>` of both pages |
| Picture of the couple | `assets/img/couple-600.webp` and `couple-950.webp` (same proportions, transparent background) |
| WhatsApp picture | `assets/img/og-en.jpg`, `og-ar.jpg` (1200 x 630) |
| Colours | top of `css/style.css` |

If you change the date or venue, change the preview text in both `<head>`s too.
WhatsApp keeps old previews for a while: add `?v=2` to the link to refresh it.

## Preview locally

    python3 -m http.server 8000

Fonts (Cormorant Upright, Alegreya Sans, Aref Ruqaa, Markazi Text) are
self-hosted under the SIL Open Font License.
