# DevBox

DevBox is a lightweight, browser-based collection of developer and IT utilities. It provides 148 tools across cryptography, data conversion, web/network troubleshooting, formatting, text generation, calculations, DevOps, and local file inspection.

The application runs in the browser with no backend, build step, or package installation. The page structure and styles are in `index.html`; tool implementations are in `app.js`.

## Features

- 148 focused utilities with search and category navigation
- Dark and light themes
- Favorites and recently used tools persisted in browser `localStorage`
- Responsive sidebar for desktop and mobile layouts
- Clipboard copy support with an automatic fallback
- Clearly labeled inputs, meaningful operation selectors, examples, and actionable results
- Timezone conversion with source and destination IANA timezone selectors
- Cron schedule builder and explainer with field editing, validation, aliases, named weekdays/months, and upcoming-run previews
- Docker `run` to Compose conversion for common runtime, networking, storage, health-check, and resource options
- SemVer 2.0 prerelease/build comparison, searchable TCP/UDP port reference, and configurable Lorem Ipsum output
- Searchable HTTP status directory covering informational, success, redirect, client-error, and server-error codes
- Bits-and-bytes conversion across decimal SI and binary IEC units (opens with the common 1 GiB = 1,024 MiB conversion), plus mass, area, volume, speed, time, and pressure converters
- Consolidated overlapping workflows for Base64/Base64URL, JSON CSV/TSV, cron schedules, CIDR calculations, permissions/umask, markup formatting/minification, and text analysis
- Interactive IPv4/IPv6 CIDR prefix selection with masks, host ranges, broadcast handling, and exact address counts
- CSV/TSV quoted-field and multiline round-trips with table downloads; whitespace-aware line diffs; Unix setuid, setgid, sticky-bit, and umask calculations
- XML well-formedness checks, readable markup formatting, and conservative HTML minification that preserves inline text and preformatted content
- Local browser execution for data and files (file processing is limited to 128 MiB per run)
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

Serve the project with a local static server:

```bash
python3 -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000). Serving on localhost also enables browser cryptography features that require a secure context.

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

An internet connection is needed to load Tailwind CSS from the CDN. Most tools run entirely in the browser. DNS, RDAP, and certificate-transparency lookups contact public Cloudflare DNS, RDAP, and crt.sh endpoints respectively; avoid submitting sensitive values to network lookup tools.

## Project Structure

```text
devbox/
|-- index.html    # Page structure and styles
|-- app.js        # Application state and tool implementations
`-- readme.md     # Project documentation
```

## Development

DevBox uses no build system. Edit `index.html` for the page shell and styles or `app.js` for application behavior, then reload the browser.

To add a tool:

1. Create a render function for the tool UI.
2. Add a tool entry to the `TOOLS` array with an ID, name, category, icon, description, keywords, and render function.
3. Reload the page and verify desktop and mobile behavior.
