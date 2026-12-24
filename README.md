# The Darkroom / الغرفة المظلمة

An Arabic-first photography portfolio experienced as a film darkroom. It is plain HTML, CSS, and JavaScript: no framework, build step, package install, or backend. `data.json` is the source of portfolio copy, category details, photographs, and WhatsApp booking settings.

## Run locally

Serve the repository root over HTTP; the page fetches `data.json`, so do not open `index.html` as a `file://` URL.

```powershell
python -m http.server 8000
```

Open `http://localhost:8000`. Any static HTTP server works.

## Add your photographs and details

1. Edit `photographer.name.ar` and `photographer.name.en` in `data.json`. The current name is **محمود كرم / Mahmoud Karam**.
2. Put image files in the repository, for example under `assets/photos/`. In `openingImage.image`, set the path for the print shown on entry.
3. For each category, update its `image` (the contact-sheet frame) and each entry in `photos`. Set the photo's `image`, `alt`, and `title`, then replace the `place`, `date`, and `camera` placeholders with accurate details. Keep each `id` unique.
4. Update both `ar` and `en` values. The supplied SVGs in `assets/images/` are clearly marked illustrations, not real portfolio photographs; replace their references in `data.json` rather than renaming them to another file type.
5. Set `photographer.whatsappNumber` to an international WhatsApp number using country code and digits, without a `+`. The booking link stays unavailable while this value is empty or invalid. Edit `bookingMessage` to change the prefilled message.

To add or remove a category, add or remove an object in `categories`. The contact-sheet frame count and gallery count are generated from that array. Keep the UI translations in `ui` when adding new interface text.

## Publish on GitHub Pages

Push the finished site to the repository's `main` branch. In GitHub, open **Settings → Pages**, choose **Deploy from a branch**, then select `main` and the repository root (`/`). Save; Pages will publish the static files without a build command.

The display and Arabic body fonts load from Google Fonts when online; system fallbacks keep the page usable without them.

## Included experience and accessibility

The entry print develops before the photographer's name appears. Category frames open hanging-print galleries; each print opens a keyboard-operable lightbox that flips to its story. The lights control switches to a paper-white gallery, and the envelope action opens WhatsApp once configured. Arabic/RTL is the default; the language toggle switches the UI to English/LTR. Images in the galleries are lazy-loaded, the entry print is eager, focus is visible, the dialog supports Escape, and motion is reduced when the visitor requests it.

## Verification

Responsive renders were inspected in Chrome responsive emulation at **390 × 844** and **1440 × 1000**. The document had no horizontal overflow at either width; gallery prints stack on mobile and scroll horizontally on desktop. The contact-sheet selection, flip-to-story state, Arabic/English switch, and lights switch were exercised in the browser. `node --check script.js`, JSON parsing, and `git diff --check` passed. This was browser emulation, not a physical-device or published-GitHub-Pages test.
