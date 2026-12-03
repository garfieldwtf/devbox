# DevBox

DevBox is a lightweight, browser-based collection of developer and IT utilities. It provides 156 tools across cryptography, data conversion, web/network troubleshooting, formatting, text generation, calculations, DevOps, and local file inspection.

The entire application is contained in a single `index.html` file and runs locally in the browser. No backend, build step, or package installation is required.

## Features

- 156 focused utilities with search and category navigation
- Dark and light themes
- Favorites and recently used tools persisted in browser `localStorage`
- Responsive sidebar for desktop and mobile layouts
- Clipboard copy support with an automatic fallback
- Local browser execution for data and files
- Tailwind CSS loaded from a CDN

## Tool Categories

| Category | Examples |
| --- | --- |
| Crypto & Security | Token, UUID, ULID, JWT, HMAC, RSA/ECDSA, BIP39, and hash tools |
| Converters | Base, URL, JSON, YAML, XML, CSV, color, CSS, and unit converters |
| Web & Network | Subnet calculators, URL parsing, cURL, HTTP, MIME, Wi-Fi QR, IPv4/IPv6 tools |
| Formatting & Code | JSON, SQL, XML, HTML, CSS, YAML, Regex, diff, and Git utilities |
| Text & Generators | Lorem Ipsum, slugify, sorting, find/replace, QR, commit, and passphrase tools |
| Math & Calculators | SemVer, timezone, bandwidth, percentage, aspect ratio, loan, and stopwatch tools |

## Getting Started

Open `index.html` directly in a modern browser:

```bash
xdg-open index.html
```

Or serve the project with a local static server:

```bash
python3 -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

## Usage

1. Browse tools through the sidebar or open a category on the home page.
2. Use the sidebar search field or press `/` to focus search.
3. Select the star button on a tool page to add it to Favorites.
4. Use the theme button in the header to switch between dark and light modes.

Favorites, recently used tools, and theme preferences are stored only in the current browser profile.

## Browser Requirements

Use a current browser with support for:

- ES6 and modern JavaScript APIs
- Web Crypto API
- `localStorage`
- Clipboard API (the page also includes a fallback)

An internet connection is needed to load Tailwind CSS from the CDN. Local tools run entirely in the browser. DNS and RDAP lookup tools send only the requested hostname, domain, or IP to public Cloudflare DNS and RDAP endpoints; avoid submitting sensitive values to network lookup tools.

## Project Structure

```text
devbox/
`-- index.html    # Page structure and styles
`-- app.js        # Application state and tool implementations
```

## Development

DevBox uses no build system. Edit `index.html` directly and reload the browser.

To add a tool:

1. Create a render function for the tool UI.
2. Add a tool entry to the `TOOLS` array with an ID, name, category, icon, description, keywords, and render function.
3. Reload the page and verify desktop and mobile behavior.
