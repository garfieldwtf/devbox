    const STORAGE_KEYS = {
      FAVORITES: 'devbox_favorites_v2',
      RECENT: 'devbox_recent_v2',
      THEME: 'devbox_theme_v2'
    };

    const state = {
      activeToolId: 'home',
      searchQuery: '',
      favorites: loadJson(STORAGE_KEYS.FAVORITES, ['json-beautifier', 'base64-converter', 'uuid-generator', 'regex-tester']),
      recent: loadJson(STORAGE_KEYS.RECENT, []),
      theme: localStorage.getItem(STORAGE_KEYS.THEME) || 'dark'
    };

    function loadJson(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    }

    function saveJson(key, val) {
      try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
    }

    function applyTheme() {
      const root = document.documentElement;
      if (state.theme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      try { localStorage.setItem(STORAGE_KEYS.THEME, state.theme); } catch {}
    }

    function toggleTheme() {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function showToast(msg, isError = false) {
      const box = document.getElementById('toast-container');
      const item = document.createElement('div');
      item.className = 'toast-enter';
      item.style.cssText = `padding:10px 14px;border-radius:12px;font-size:13px;font-weight:600;color:#fff;box-shadow:0 10px 25px rgba(0,0,0,0.35);background:${isError ? '#dc2626' : '#059669'};`;
      item.textContent = (isError ? '✕ ' : '✓ ') + msg;
      box.appendChild(item);
      setTimeout(() => {
        item.style.opacity = '0';
        item.style.transition = 'opacity 0.2s ease';
        setTimeout(() => item.remove(), 200);
      }, 2100);
    }

    function copyText(text, label = 'Copied to clipboard') {
      const val = String(text ?? '');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(() => showToast(label)).catch(() => fallbackCopy(val, label));
      } else {
        fallbackCopy(val, label);
      }
    }

    function fallbackCopy(val, label) {
      const ta = document.createElement('textarea');
      ta.value = val;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast(label);
      } catch {
        showToast('Copy failed', true);
      }
      document.body.removeChild(ta);
    }

    function toggleSidebar(forceOpen) {
      const sb = document.getElementById('sidebar');
      const bd = document.getElementById('sidebar-backdrop');
      const open = typeof forceOpen === 'boolean' ? forceOpen : !sb.classList.contains('open');
      sb.classList.toggle('open', open);
      bd.classList.toggle('open', open);
    }

    function utf8ToBytes(str) { return new TextEncoder().encode(str); }
    function bytesToUtf8(bytes) { return new TextDecoder().decode(bytes); }
    function bytesToHex(bytes) { return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(''); }
    function bytesToBase64(bytes) {
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin);
    }
    function base64ToBytes(b64) {
      const clean = b64.trim().replace(/\s+/g, '');
      const bin = atob(clean);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }

    function md5(inputStr) {
      function rotl(x, c) { return (x << c) | (x >>> (32 - c)); }
      const bytes = utf8ToBytes(inputStr);
      const origBits = bytes.length * 8;
      const withOne = new Uint8Array(bytes.length + 1);
      withOne.set(bytes);
      withOne[bytes.length] = 0x80;
      const padLen = (64 - ((withOne.length + 8) % 64)) % 64;
      const msg = new Uint8Array(withOne.length + padLen + 8);
      msg.set(withOne);
      const view = new DataView(msg.buffer);
      view.setUint32(msg.length - 8, origBits >>> 0, true);
      view.setUint32(msg.length - 4, Math.floor(origBits / 0x100000000) >>> 0, true);

      const K = new Uint32Array([
        0xd76aa478, 0xe8c7b756, 0x242070db, 0xc1bdceee, 0xf57c0faf, 0x4787c62a, 0xa8304613, 0xfd469501,
        0x698098d8, 0x8b44f7af, 0xffff5bb1, 0x895cd7be, 0x6b901122, 0xfd987193, 0xa679438e, 0x49b40821,
        0xf61e2562, 0xc040b340, 0x265e5a51, 0xe9b6c7aa, 0xd62f105d, 0x02441453, 0xd8a1e681, 0xe7d3fbc8,
        0x21e1cde6, 0xc33707d6, 0xf4d50d87, 0x455a14ed, 0xa9e3e905, 0xfcefa3f8, 0x676f02d9, 0x8d2a4c8a,
        0xfffa3942, 0x8771f681, 0x6d9d6122, 0xfde5380c, 0xa4beea44, 0x4bdecfa9, 0xf6bb4b60, 0xbebfbc70,
        0x289b7ec6, 0xeaa127fa, 0xd4ef3085, 0x04881d05, 0xd9d4d039, 0xe6db99e5, 0x1fa27cf8, 0xc4ac5665,
        0xf4292244, 0x432aff97, 0xab9423a7, 0xfc93a039, 0x655b59c3, 0x8f0ccc92, 0xffeff47d, 0x85845dd1,
        0x6fa87e4f, 0xfe2ce6e0, 0xa3014314, 0x4e0811a1, 0xf7537e82, 0xbd3af235, 0x2ad7d2bb, 0xeb86d391
      ]);
      const S = [
        7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
        5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
        4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
        6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21
      ];

      let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
      const M = new Uint32Array(16);

      for (let offset = 0; offset < msg.length; offset += 64) {
        for (let i = 0; i < 16; i++) M[i] = view.getUint32(offset + i * 4, true);
        let A = a0, B = b0, C = c0, D = d0;
        for (let i = 0; i < 64; i++) {
          let F, g;
          if (i < 16) { F = (B & C) | (~B & D); g = i; }
          else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
          else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
          else { F = C ^ (B | ~D); g = (7 * i) % 16; }
          const temp = D;
          D = C;
          C = B;
          B = (B + rotl((A + F + K[i] + M[g]) >>> 0, S[i])) >>> 0;
          A = temp;
        }
        a0 = (a0 + A) >>> 0;
        b0 = (b0 + B) >>> 0;
        c0 = (c0 + C) >>> 0;
        d0 = (d0 + D) >>> 0;
      }

      const out = new Uint8Array(16);
      const outView = new DataView(out.buffer);
      outView.setUint32(0, a0, true);
      outView.setUint32(4, b0, true);
      outView.setUint32(8, c0, true);
      outView.setUint32(12, d0, true);
      return bytesToHex(out);
    }

    async function shaDigest(algo, str) {
      if (!window.crypto || !window.crypto.subtle) {
        return 'Requires HTTPS or localhost (WebCrypto)';
      }
      const buf = await window.crypto.subtle.digest(algo, utf8ToBytes(str));
      return bytesToHex(new Uint8Array(buf));
    }

    const CATEGORIES = ['Crypto & Security', 'Converters', 'Web & Network', 'Formatting & Code', 'Text & Generators', 'Math & Calculators'];

    const TOOLS = [
      // Crypto & Security
      { id: 'token-generator', name: 'Token Generator', category: 'Crypto & Security', icon: '🔑', desc: 'Generate random tokens, secrets, and API keys with custom character sets.', kw: ['token', 'password', 'secret', 'random', 'key'], render: renderTokenGenerator },
      { id: 'hash-text', name: 'Hash Text', category: 'Crypto & Security', icon: '#️⃣', desc: 'Generate MD5, SHA-1, SHA-256, and SHA-512 hashes locally.', kw: ['md5', 'sha1', 'sha256', 'sha512', 'hash', 'digest'], render: renderHashText },
      { id: 'uuid-generator', name: 'UUID / GUID Generator', category: 'Crypto & Security', icon: '🆔', desc: 'Generate v4 UUIDs in bulk with uppercase and hyphen options.', kw: ['uuid', 'guid', 'v4', 'id'], render: renderUuidGenerator },
      { id: 'ulid-nanoid', name: 'ULID & NanoID Generator', category: 'Crypto & Security', icon: '⚡', desc: 'Generate lexicographically sortable ULIDs and compact NanoIDs.', kw: ['ulid', 'nanoid', 'id', 'sortable'], render: renderUlidNanoid },
      { id: 'jwt-decoder', name: 'JWT Decoder', category: 'Crypto & Security', icon: '🎟️', desc: 'Decode JWT headers, payloads, and inspect iat/exp timestamps.', kw: ['jwt', 'token', 'bearer', 'decode'], render: renderJwtDecoder },
      { id: 'hmac-generator', name: 'HMAC Generator', category: 'Crypto & Security', icon: '🔏', desc: 'Compute HMAC-SHA-256 or HMAC-SHA-512 signatures from a secret key and message.', kw: ['hmac', 'signature', 'sha256', 'sha512', 'key'], render: renderHmacGenerator },
      { id: 'password-strength', name: 'Password Strength Analyzer', category: 'Crypto & Security', icon: '🛡️', desc: 'Estimate password entropy, character diversity, and crack-time indicators.', kw: ['password', 'entropy', 'strength', 'security'], render: renderPasswordStrength },
      { id: 'checksum-verifier', name: 'Text & Hex Checksum Comparator', category: 'Crypto & Security', icon: '✔️', desc: 'Compare two hashes or checksums visually.', kw: ['checksum', 'hash', 'compare', 'verify'], render: renderChecksumVerifier },
      { id: 'rot13-caesar', name: 'ROT13 & Caesar Cipher', category: 'Crypto & Security', icon: '🔄', desc: 'Shift alphabetic letters by ROT13 or any custom Caesar offset (-25 to +25).', kw: ['rot13', 'caesar', 'cipher', 'shift'], render: renderRot13Caesar },
      { id: 'rsa-keypair', name: 'RSA Key Pair Generator', category: 'Crypto & Security', icon: '🔐', desc: 'Generate RSA-2048 or RSA-4096 public/private key pairs in PEM format via WebCrypto.', kw: ['rsa', 'ssh', 'keypair', 'pem', 'public key', 'private key'], render: renderRsaKeypair },
      { id: 'bip39-generator', name: 'BIP39 Mnemonic Generator', category: 'Crypto & Security', icon: '🌱', desc: 'Generate 12-, 15-, 18-, 21-, or 24-word recovery seed phrases.', kw: ['bip39', 'mnemonic', 'seed', 'phrase', 'crypto', 'wallet'], render: renderBip39Generator },
      { id: 'bcrypt-tool', name: 'Salted Costed Digest Generator', category: 'Crypto & Security', icon: '🧂', desc: 'Generate costed salted SHA-256 digests with random salts locally.', kw: ['hash', 'password', 'salt', 'digest'], render: renderBcryptTool },
      { id: 'keypair-ecdsa', name: 'ECDSA Key Pair Generator', category: 'Crypto & Security', icon: '🗝️', desc: 'Generate P-256 or P-384 elliptic curve public/private PEM key pairs via WebCrypto.', kw: ['ecdsa', 'keypair', 'pem', 'p-256', 'p-384', 'elliptic'], render: renderEcdsaKeypair },

      // Converters
      { id: 'base64-converter', name: 'Base64 & Base64URL Converter', category: 'Converters', icon: '🔤', desc: 'Encode and decode UTF-8 text with standard Base64 or unpadded Base64URL for URLs and JWTs.', kw: ['base64', 'base64url', 'url-safe', 'encode', 'decode', 'jwt'], render: renderBase64Converter },
      { id: 'base-converter', name: 'Integer Base Converter', category: 'Converters', icon: '🔢', desc: 'Convert integers across Binary (2), Octal (8), Decimal (10), and Hex (16).', kw: ['binary', 'octal', 'decimal', 'hex', 'base'], render: renderBaseConverter },
      { id: 'color-converter', name: 'Color Converter', category: 'Converters', icon: '🎨', desc: 'Convert colors between HEX, RGB, and HSL with a live swatch.', kw: ['color', 'hex', 'rgb', 'hsl'], render: renderColorConverter },
      { id: 'json-yaml', name: 'JSON ↔ YAML Converter', category: 'Converters', icon: '🔁', desc: 'Convert between JSON and YAML structures.', kw: ['json', 'yaml', 'yml', 'config'], render: renderJsonYaml },
      { id: 'json-csv', name: 'JSON ↔ CSV / TSV Converter', category: 'Converters', icon: '📋', desc: 'Convert object arrays to quoted CSV or TSV and parse them back, including escaped quotes and multiline cells.', kw: ['json', 'csv', 'tsv', 'table', 'spreadsheet', 'delimited'], render: renderJsonCsv },
      { id: 'json-xml', name: 'JSON ↔ XML Converter', category: 'Converters', icon: '🧩', desc: 'Convert JSON objects/arrays to XML elements and parse XML back to JSON.', kw: ['json', 'xml', 'convert'], render: renderJsonXml },
      { id: 'case-converter', name: 'Case & Naming Convention Converter', category: 'Converters', icon: 'Aa', desc: 'Convert identifiers to camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, or Title Case.', kw: ['naming', 'camel', 'snake', 'kebab', 'pascal', 'case'], render: renderCaseConverter },
      { id: 'epoch-converter', name: 'Unix Timestamp Converter', category: 'Converters', icon: '⏱️', desc: 'Convert Unix timestamps (seconds or ms) to ISO, UTC, and local dates.', kw: ['epoch', 'unix', 'timestamp', 'date'], render: renderEpochConverter },
      { id: 'roman-numeral', name: 'Roman Numeral Converter', category: 'Converters', icon: '🏛️', desc: 'Convert integers (1–3999) to Roman numerals and Roman numerals back to decimal.', kw: ['roman', 'numeral', 'number'], render: renderRomanNumeral },
      { id: 'byte-unit-converter', name: 'Bits & Bytes Converter', category: 'Converters', icon: '💾', desc: 'Convert bits and bytes across decimal SI and binary IEC units; opens with 1 GiB = 1,024 MiB.', kw: ['bits', 'bytes', 'kb', 'mb', 'gb', 'kib', 'mib', 'storage', 'memory'], render: renderByteUnitConverter },
      { id: 'css-unit-converter', name: 'CSS PX / REM / EM Converter', category: 'Converters', icon: '📏', desc: 'Convert pixel dimensions to rem and em based on a configurable root font size.', kw: ['css', 'px', 'rem', 'em', 'font'], render: renderCssUnitConverter },
      { id: 'ascii-converter', name: 'ASCII & Unicode Code Points', category: 'Converters', icon: '🔣', desc: 'Inspect characters, decimal/hex ASCII codes, and U+ Unicode code points.', kw: ['ascii', 'unicode', 'codepoint', 'char'], render: renderAsciiConverter },
      { id: 'base32-converter', name: 'Base32 Encoder / Decoder', category: 'Converters', icon: '32', desc: 'Encode and decode UTF-8 strings using RFC 4648 Base32.', kw: ['base32', 'encode', 'decode', 'rfc4648'], render: renderBase32Converter },
      { id: 'base58-converter', name: 'Base58 Encoder / Decoder', category: 'Converters', icon: '58', desc: 'Encode and decode text or hex bytes using Base58 alphabet.', kw: ['base58', 'encode', 'decode', 'crypto'], render: renderBase58Converter },
      { id: 'toml-converter', name: 'JSON → TOML Converter', category: 'Converters', icon: '⚙️', desc: 'Convert JSON objects into TOML configuration key-value and table syntax.', kw: ['toml', 'json', 'config', 'convert'], render: renderJsonToml },
      { id: 'date-format-converter', name: 'Date & Time Format Converter', category: 'Converters', icon: '📅', desc: 'Parse date/time input and show ISO 8601, UTC, local time, SQL, and Unix timestamps.', kw: ['date', 'iso', 'iso8601', 'rfc2822', 'sql', 'datetime', 'epoch'], render: renderDateFormatConverter },
      { id: 'temperature-converter', name: 'Temperature Converter', category: 'Converters', icon: '🌡️', desc: 'Convert temperatures across Celsius (°C), Fahrenheit (°F), and Kelvin (K).', kw: ['temperature', 'celsius', 'fahrenheit', 'kelvin'], render: renderTemperatureConverter },
      { id: 'angle-converter', name: 'Angle Unit Converter', category: 'Converters', icon: '📐', desc: 'Convert angles between Degrees, Radians, and Gradians.', kw: ['angle', 'degrees', 'radians', 'gradians'], render: renderAngleConverter },
      { id: 'length-converter', name: 'Length Unit Converter', category: 'Converters', icon: '📏', desc: 'Convert lengths across m, km, cm, feet, and miles.', kw: ['length', 'meters', 'kilometers', 'feet', 'miles', 'inches'], render: renderLengthConverter },
      { id: 'mass-converter', name: 'Mass & Weight Converter', category: 'Converters', icon: '⚖️', desc: 'Convert metric and common US/UK mass units, including mg, g, kg, tonnes, ounces, and pounds.', kw: ['mass', 'weight', 'kg', 'pounds', 'ounces', 'tonnes'], render: renderMassConverter },
      { id: 'area-converter', name: 'Area Unit Converter', category: 'Converters', icon: '🗺️', desc: 'Convert metric and imperial areas, including square units, hectares, acres, and square miles.', kw: ['area', 'square', 'hectare', 'acre', 'm²', 'ft²'], render: renderAreaConverter },
      { id: 'volume-converter', name: 'Volume Unit Converter', category: 'Converters', icon: '🧪', desc: 'Convert metric and US/UK volume units, including liters, milliliters, cups, pints, and gallons.', kw: ['volume', 'liters', 'gallons', 'cups', 'pints', 'fluid ounces'], render: renderVolumeConverter },
      { id: 'speed-converter', name: 'Speed Unit Converter', category: 'Converters', icon: '🚗', desc: 'Convert speed between meters per second, kilometers per hour, miles per hour, knots, and feet per second.', kw: ['speed', 'velocity', 'mph', 'km/h', 'knots'], render: renderSpeedConverter },
      { id: 'time-unit-converter', name: 'Time Unit Converter', category: 'Converters', icon: '⌛', desc: 'Convert durations from nanoseconds and milliseconds through seconds, minutes, hours, days, and weeks.', kw: ['time', 'duration', 'seconds', 'minutes', 'hours', 'days'], render: renderTimeUnitConverter },
      { id: 'pressure-converter', name: 'Pressure Unit Converter', category: 'Converters', icon: '🌬️', desc: 'Convert pressure between pascals, kilopascals, bar, atmospheres, torr, and psi.', kw: ['pressure', 'pascal', 'bar', 'atm', 'torr', 'psi'], render: renderPressureConverter },

      // Web & Network
      { id: 'url-encoder', name: 'URL Encoder / Decoder', category: 'Web & Network', icon: '🔗', desc: 'Percent-encode and decode URI components safely.', kw: ['url', 'uri', 'encode', 'decode'], render: renderUrlEncoder },
      { id: 'html-entities', name: 'HTML Entity Encoder', category: 'Web & Network', icon: '&lt;&gt;', desc: 'Escape characters to HTML entities or unescape entities back to text.', kw: ['html', 'entity', 'escape', 'unescape'], render: renderHtmlEntities },
      { id: 'url-parser', name: 'URL & Query Parser', category: 'Web & Network', icon: '🧭', desc: 'Inspect URL protocol, host, port, path, hash, and query parameters.', kw: ['url', 'query', 'params', 'parse'], render: renderUrlParser },
      { id: 'query-string-builder', name: 'Query String Builder', category: 'Web & Network', icon: '❓', desc: 'Add key/value parameters and build an encoded URL query string.', kw: ['query', 'params', 'url', 'searchparams'], render: renderQueryStringBuilder },
      { id: 'basic-auth', name: 'HTTP Basic Auth Header', category: 'Web & Network', icon: '🪪', desc: 'Generate an Authorization: Basic header from username and password.', kw: ['basic auth', 'http', 'header', 'authorization'], render: renderBasicAuth },
      { id: 'bearer-curl-builder', name: 'cURL Command Builder', category: 'Web & Network', icon: '📡', desc: 'Build ready-to-run cURL commands with method, headers, bearer token, and JSON body.', kw: ['curl', 'http', 'api', 'request', 'bearer'], render: renderCurlBuilder },
      { id: 'ipv4-hex-bin', name: 'IPv4 Binary & Hex Converter', category: 'Web & Network', icon: '🛰️', desc: 'Convert an IPv4 address between dotted decimal, 32-bit integer, hex, and binary.', kw: ['ipv4', 'binary', 'hex', 'ip'], render: renderIpv4HexBin },
      { id: 'device-info', name: 'Browser & Device Info', category: 'Web & Network', icon: '💻', desc: 'View user agent, viewport dimensions, screen resolution, locale, and time zone.', kw: ['browser', 'device', 'screen', 'viewport', 'user agent'], render: renderDeviceInfo },
      { id: 'mime-lookup', name: 'MIME Type Reference', category: 'Web & Network', icon: '📦', desc: 'Look up common file extensions and their standard MIME / content types.', kw: ['mime', 'content-type', 'media type', 'extension'], render: renderMimeLookup },
      { id: 'wifi-qr', name: 'Wi-Fi QR Code Generator', category: 'Web & Network', icon: '📶', desc: 'Generate a Wi-Fi connection string and scannable matrix PNG.', kw: ['wifi', 'qr', 'ssid', 'wpa'], render: renderWifiQr },
      { id: 'og-meta-generator', name: 'Open Graph Meta Generator', category: 'Web & Network', icon: '🏷️', desc: 'Generate Open Graph and Twitter card HTML <meta> tags.', kw: ['open graph', 'og', 'meta', 'seo', 'social', 'twitter'], render: renderOgMetaGenerator },
      { id: 'mac-lookup', name: 'MAC Address Formatter & Lookup', category: 'Web & Network', icon: '🖧', desc: 'Normalize MAC addresses (colon, hyphen, dot) and inspect unicast/multicast & LAA/UAA bits.', kw: ['mac', 'address', 'oui', 'network', 'ethernet'], render: renderMacAddressTool },
      { id: 'ipv6-expander', name: 'IPv6 Address Inspector', category: 'Web & Network', icon: '🌍', desc: 'Inspect IPv6 addresses, expand hextets, and classify loopback/link-local/ULA ranges.', kw: ['ipv6', 'ip', 'network', 'address'], render: renderIpv6Inspector },
      { id: 'user-agent-parser', name: 'User-Agent Parser', category: 'Web & Network', icon: '🕵️', desc: 'Parse browser family, OS hints, and device class from any User-Agent string.', kw: ['user-agent', 'ua', 'browser', 'os'], render: renderUserAgentParser },
      { id: 'email-normalizer', name: 'Email Address Normalizer', category: 'Web & Network', icon: '✉️', desc: 'Normalize email casing, strip +plus tags, and handle Gmail dot-insensitivity.', kw: ['email', 'normalize', 'plus addressing', 'gmail'], render: renderEmailNormalizer },

      // Formatting & Code
      { id: 'json-beautifier', name: 'JSON Formatter & Minifier', category: 'Formatting & Code', icon: '{ }', desc: 'Validate, format, minify, and copy JSON with configurable indentation.', kw: ['json', 'format', 'pretty', 'minify', 'validate'], render: renderJsonBeautifier },
      { id: 'json-path-sorter', name: 'JSON Key Sorter', category: 'Formatting & Code', icon: '🔡', desc: 'Recursively sort object keys alphabetically for deterministic diffs.', kw: ['json', 'sort', 'keys', 'order'], render: renderJsonKeySorter },
      { id: 'sql-formatter', name: 'SQL Formatter', category: 'Formatting & Code', icon: '🗄️', desc: 'Format SQL queries with line breaks for major clauses and conditions.', kw: ['sql', 'format', 'query'], render: renderSqlFormatter },
      { id: 'xml-formatter', name: 'XML / HTML Formatter & Minifier', category: 'Formatting & Code', icon: '📄', desc: 'Validate and format XML or HTML fragments, or conservatively minify HTML while preserving meaningful inline whitespace.', kw: ['xml', 'html', 'format', 'indent', 'minify'], render: renderXmlFormatter },
      { id: 'css-minifier', name: 'CSS Beautifier & Minifier', category: 'Formatting & Code', icon: '🎨', desc: 'Format or strip comments and whitespace from CSS stylesheets.', kw: ['css', 'minify', 'beautify', 'style'], render: renderCssMinifier },
      { id: 'regex-tester', name: 'Regex Tester', category: 'Formatting & Code', icon: '.*', desc: 'Test regular expressions against sample text and inspect matches and groups.', kw: ['regex', 'regexp', 'pattern', 'match'], render: renderRegexTester },
      { id: 'regex-cheatsheet', name: 'Regex Quick Reference', category: 'Formatting & Code', icon: '📖', desc: 'Common regular expression tokens, anchors, quantifiers, and lookarounds.', kw: ['regex', 'cheatsheet', 'reference', 'tokens'], render: renderRegexCheatsheet },
      { id: 'diff-checker', name: 'Text Diff & Whitespace Comparator', category: 'Formatting & Code', icon: '⚖️', desc: 'Align inserted and deleted lines, compare exactly or ignore whitespace, and normalize line endings.', kw: ['diff', 'compare', 'changes', 'whitespace', 'line-ending'], render: renderDiffChecker },
      { id: 'crontab-generator', name: 'Cron Builder & Explainer', category: 'Formatting & Code', icon: '🗓️', desc: 'Build and validate schedules, explain fields, preview upcoming runs, and generate full crontab entries.', kw: ['cron', 'crontab', 'schedule', 'explainer'], render: renderCrontabGenerator },
      { id: 'chmod-calculator', name: 'Unix Permissions & umask', category: 'Formatting & Code', icon: '🔐', desc: 'Build rwx permissions, convert special octal and symbolic modes, and calculate file/directory permissions from umask.', kw: ['chmod', 'unix', 'linux', 'permissions', 'rwx', 'umask', 'setuid', 'setgid', 'sticky'], render: renderChmodCalculator },
      { id: 'docker-compose-gen', name: 'Docker Run → Compose', category: 'Formatting & Code', icon: '🐳', desc: 'Convert basic docker run flags, ports, volumes, and env vars into Compose YAML.', kw: ['docker', 'compose', 'yaml', 'container'], render: renderDockerComposeGen },
      { id: 'yaml-formatter', name: 'YAML Formatter & Normalizer', category: 'Formatting & Code', icon: '📑', desc: 'Normalize tabs to spaces and trim trailing whitespace in YAML configurations.', kw: ['yaml', 'yml', 'format', 'validate'], render: renderYamlFormatter },
      { id: 'git-cheatsheet', name: 'Git Commands Cheatsheet', category: 'Formatting & Code', icon: '🔀', desc: 'Quick reference of everyday Git commands for branching, rebasing, stashing, and resets.', kw: ['git', 'commands', 'cheatsheet', 'rebase', 'branch'], render: renderGitCheatsheet },

      // Text & Generators
      { id: 'lorem-ipsum', name: 'Lorem Ipsum Generator', category: 'Text & Generators', icon: '¶', desc: 'Generate placeholder paragraphs for UI layouts and testing.', kw: ['lorem', 'ipsum', 'placeholder', 'text'], render: renderLoremIpsum },
      { id: 'text-inspector', name: 'Text Statistics, Frequency & Readability', category: 'Text & Generators', icon: '📊', desc: 'Analyze character, word, line, and byte counts plus word frequency, sentence length, and estimated readability.', kw: ['word count', 'character count', 'lines', 'stats', 'frequency', 'readability'], render: renderTextInspector },
      { id: 'slugify', name: 'Slugify String', category: 'Text & Generators', icon: '🏷️', desc: 'Turn headings or strings into clean URL slugs.', kw: ['slug', 'url', 'kebab'], render: renderSlugify },
      { id: 'text-sorter', name: 'Line Sorter & Deduplicator', category: 'Text & Generators', icon: '↕️', desc: 'Sort lines A→Z or Z→A and remove duplicate lines.', kw: ['sort', 'dedupe', 'unique', 'lines'], render: renderTextSorter },
      { id: 'line-prefix-suffix', name: 'Line Prefix / Suffix & Join', category: 'Text & Generators', icon: '➕', desc: 'Add prefixes and suffixes to non-empty lines and join with newlines or commas.', kw: ['lines', 'prefix', 'suffix', 'wrap', 'quote'], render: renderLinePrefixSuffix },
      { id: 'text-reverser', name: 'String & Line Reverser', category: 'Text & Generators', icon: '↩️', desc: 'Reverse entire text character-by-character or reverse line order.', kw: ['reverse', 'flip', 'text'], render: renderTextReverser },
      { id: 'find-replace', name: 'Find & Replace (Literal / Regex)', category: 'Text & Generators', icon: '🔍', desc: 'Search and replace substrings or regex matches across multi-line text.', kw: ['find', 'replace', 'search', 'regex'], render: renderFindReplace },
      { id: 'markdown-preview', name: 'Markdown Previewer', category: 'Text & Generators', icon: '📝', desc: 'Write Markdown on the left and preview rendered HTML on the right.', kw: ['markdown', 'md', 'preview', 'html'], render: renderMarkdownPreview },
      { id: 'qrcode-generator', name: 'QR Code Matrix & PNG', category: 'Text & Generators', icon: '🔳', desc: 'Render a matrix on HTML5 canvas and export as PNG.', kw: ['qr', 'qrcode', 'canvas', 'png'], render: renderQrGenerator },
      { id: 'git-commit-helper', name: 'Conventional Commit Builder', category: 'Text & Generators', icon: '🌿', desc: 'Format Conventional Commit messages with type, scope, and breaking flag.', kw: ['git', 'commit', 'conventional', 'semver'], render: renderGitCommitBuilder },
      { id: 'nato-alphabet', name: 'NATO Phonetic Alphabet', category: 'Text & Generators', icon: '✈️', desc: 'Translate letters and digits into NATO phonetic code words.', kw: ['nato', 'phonetic', 'alphabet', 'callsign'], render: renderNatoAlphabet },
      { id: 'morse-code', name: 'Morse Code Translator', category: 'Text & Generators', icon: '••—', desc: 'Convert text to dots and dashes and decode Morse sequences back to text.', kw: ['morse', 'code', 'dots', 'dashes'], render: renderMorseCode },
      { id: 'random-port', name: 'Random Port Generator', category: 'Text & Generators', icon: '🎲', desc: 'Generate random unregistered or ephemeral TCP/UDP port numbers (1024–65535).', kw: ['port', 'random', 'tcp', 'udp'], render: renderRandomPort },
      { id: 'ascii-banner', name: 'ASCII Box Banner Generator', category: 'Text & Generators', icon: '🖼️', desc: 'Render short text into boxed ASCII banners for CLI scripts and READMEs.', kw: ['ascii', 'banner', 'cli', 'art', 'box'], render: renderAsciiBanner },
      { id: 'password-generator', name: 'Memorable Passphrase Generator', category: 'Text & Generators', icon: '🧠', desc: 'Generate multi-word passphrases with customizable word count and separator.', kw: ['passphrase', 'password', 'words', 'generator'], render: renderPassphraseGenerator },
      { id: 'text-to-binary', name: 'Text ↔ Binary Converter', category: 'Text & Generators', icon: '01', desc: 'Convert UTF-8 text into 8-bit binary bytes and decode binary back to text.', kw: ['binary', 'text', 'ascii', 'utf8'], render: renderTextBinary },
      { id: 'text-to-hex', name: 'Text ↔ Hex Converter', category: 'Text & Generators', icon: '0x', desc: 'Convert UTF-8 strings into hexadecimal byte sequences and decode hex back to text.', kw: ['hex', 'hexadecimal', 'text', 'bytes'], render: renderTextHex },

      // Math & Calculators
      { id: 'percentage-calc', name: 'Percentage Calculator', category: 'Math & Calculators', icon: '%', desc: 'Compute percentage of a value and percentage change.', kw: ['percent', 'percentage', 'delta', 'change'], render: renderPercentageCalc },
      { id: 'aspect-ratio', name: 'Aspect Ratio Calculator', category: 'Math & Calculators', icon: '📐', desc: 'Calculate simplified aspect ratios and decimal ratio for width and height.', kw: ['aspect', 'ratio', 'resolution', 'width', 'height'], render: renderAspectRatio },
      { id: 'base64-file-inspector', name: 'Data URL & File Base64', category: 'Math & Calculators', icon: '📎', desc: 'Pick any local file to inspect its MIME type, size, and Data URL.', kw: ['file', 'base64', 'data url', 'mime'], render: renderFileBase64 },
      { id: 'http-status-lookup', name: 'HTTP Status Code Reference', category: 'Math & Calculators', icon: '🚦', desc: 'Search and filter standard HTTP status codes (2xx–5xx) and meanings.', kw: ['http', 'status', '200', '404', '500', 'codes'], render: renderHttpStatusLookup },
      { id: 'ports-reference', name: 'Common TCP/UDP Ports', category: 'Math & Calculators', icon: '🔌', desc: 'Quick reference for standard network ports (21, 22, 53, 80, 443, 3306, 5432, 6379, 8080).', kw: ['ports', 'tcp', 'udp', 'ssh', 'http', 'postgres'], render: renderPortsReference },
      { id: 'semver-comparator', name: 'SemVer Parser & Comparator', category: 'Math & Calculators', icon: '🏷️', desc: 'Validate SemVer 2.0 versions and compare prerelease precedence, build metadata, and core versions.', kw: ['semver', 'version', 'prerelease', 'build metadata', 'major', 'minor', 'patch'], render: renderSemverComparator },
      { id: 'timezone-diff', name: 'UTC Time Zone Converter', category: 'Math & Calculators', icon: '🌍', desc: 'Convert a UTC date/time into any supported IANA timezone.', kw: ['timezone', 'utc', 'time', 'offset', 'iana'], render: renderTimezoneConverter },
      { id: 'bandwidth-time', name: 'Transfer Time Calculator', category: 'Math & Calculators', icon: '🚀', desc: 'Estimate file transfer duration from GB size and network throughput (Mbps).', kw: ['bandwidth', 'transfer', 'mbps', 'gbps', 'download'], render: renderBandwidthCalc },
      { id: 'uuid-inspector', name: 'UUID Version & Variant Inspector', category: 'Math & Calculators', icon: '🔬', desc: 'Inspect a UUID string to check format validity, version nibble, and variant bits.', kw: ['uuid', 'inspect', 'version', 'variant'], render: renderUuidInspector },
      { id: 'math-evaluator', name: 'Arithmetic Expression Evaluator', category: 'Math & Calculators', icon: '🧮', desc: 'Evaluate arithmetic expressions (+, -, *, /, %, **, parentheses) safely in the browser.', kw: ['math', 'calculator', 'expression', 'arithmetic'], render: renderMathEvaluator },
      { id: 'loan-amortization', name: 'Loan & EMI Calculator', category: 'Math & Calculators', icon: '🏦', desc: 'Calculate monthly payment, total interest, and total cost from principal, rate, and term.', kw: ['loan', 'emi', 'mortgage', 'interest', 'finance'], render: renderLoanCalculator },
      { id: 'chronometer-stopwatch', name: 'Stopwatch & Lap Timer', category: 'Math & Calculators', icon: '⏱️', desc: 'Browser stopwatch with lap splits and elapsed time readout.', kw: ['stopwatch', 'timer', 'lap', 'chronometer'], render: renderStopwatch },
      { id: 'subnet-ipv4-range', name: 'IPv4 Subnet Membership Checker', category: 'Math & Calculators', icon: '🔎', desc: 'Check whether an IPv4 address falls inside a CIDR subnet.', kw: ['cidr', 'ip', 'range', 'subnet', 'check'], render: renderIpRangeChecker },

      // Suggested Developer Tools
      { id: 'json-schema-tool', name: 'JSON Schema Generator & Validator', category: 'Formatting & Code', icon: '▦', desc: 'Infer a JSON Schema from JSON and validate JSON values locally.', kw: ['json', 'schema', 'validate'], render: renderSuggestedTool },
      { id: 'json-jwt-diff', name: 'JSON / JWT Diff', category: 'Formatting & Code', icon: '≠', desc: 'Compare JSON objects or decoded JWT payloads and highlight differences.', kw: ['json', 'jwt', 'diff', 'compare'], render: renderSuggestedTool },
      { id: 'yaml-toml-validator', name: 'YAML & TOML Validator', category: 'Formatting & Code', icon: '✓', desc: 'Check YAML or TOML structure and normalize indentation warnings.', kw: ['yaml', 'toml', 'validate'], render: renderSuggestedTool },
      { id: 'sql-orm-builder', name: 'SQL / ORM Query Builder', category: 'Formatting & Code', icon: '🧱', desc: 'Map a simple SQL query to equivalent-style ORM builder examples.', kw: ['sql', 'orm', 'prisma', 'drizzle'], render: renderSuggestedTool },
      { id: 'code-highlighter', name: 'Code / Command Highlighter', category: 'Formatting & Code', icon: '🎨', desc: 'Escape and inspect shell, SQL, JSON, HTML, Docker, and YAML code.', kw: ['code', 'syntax', 'highlight', 'shell'], render: renderSuggestedTool },
      { id: 'regex-builder', name: 'Regular Expression Builder', category: 'Formatting & Code', icon: '.*', desc: 'Build common regular expressions visually and test matching text.', kw: ['regex', 'builder', 'pattern'], render: renderSuggestedTool },
      { id: 'unicode-inspector', name: 'Unicode / Invisible Character Inspector', category: 'Converters', icon: '‍', desc: 'Find control characters, invisible code points, and homoglyph-like characters.', kw: ['unicode', 'invisible', 'control', 'homoglyph'], render: renderSuggestedTool },
      { id: 'env-converter', name: 'Environment Variable Converter', category: 'Converters', icon: 'ENV', desc: 'Convert environment variables between JSON, .env, shell, YAML, and Docker formats.', kw: ['env', 'dotenv', 'yaml', 'docker'], render: renderSuggestedTool },
      { id: 'string-escape-tool', name: 'String Escape / Unescape', category: 'Converters', icon: '\\', desc: 'Escape or unescape text for JSON, JavaScript, Python, shell, and C-style strings.', kw: ['escape', 'unescape', 'string', 'json'], render: renderSuggestedTool },

      // Suggested Security Tools
      { id: 'certificate-decoder', name: 'Certificate Decoder', category: 'Crypto & Security', icon: '📜', desc: 'Inspect PEM certificate text, key sizes, SAN-like strings, and encoded metadata.', kw: ['certificate', 'x509', 'pem', 'san'], render: renderSuggestedTool },
      { id: 'csr-certificate-inspector', name: 'CSR / Certificate Inspector', category: 'Crypto & Security', icon: '🪪', desc: 'Inspect PEM CSR and certificate blocks and summarize embedded fields.', kw: ['csr', 'certificate', 'pem', 'x509'], render: renderSuggestedTool },
      { id: 'pem-der-jwk-converter', name: 'JWK → PEM Converter / PEM Inspector', category: 'Crypto & Security', icon: '🔑', desc: 'Export RSA/ECDSA public or private JWK keys as PEM, or inspect a PEM block locally.', kw: ['pem', 'der', 'jwk', 'key'], render: renderSuggestedTool },
      { id: 'pgp-fingerprint', name: 'PGP Key Fingerprint Inspector', category: 'Crypto & Security', icon: '🛡️', desc: 'Inspect PGP armored blocks and calculate a SHA-256 fingerprint of key text.', kw: ['pgp', 'gpg', 'fingerprint', 'key'], render: renderSuggestedTool },
      { id: 'entropy-analyzer', name: 'Entropy Analyzer', category: 'Crypto & Security', icon: '∿', desc: 'Measure Shannon entropy and character diversity for secrets or random data.', kw: ['entropy', 'random', 'secret'], render: renderSuggestedTool },
      { id: 'secret-exposure-scanner', name: 'API Key Exposure Scanner', category: 'Crypto & Security', icon: '🚨', desc: 'Detect likely API keys, private keys, bearer tokens, and credential assignments.', kw: ['secret', 'api key', 'token', 'scanner'], render: renderSuggestedTool },
      { id: 'hash-format-identifier', name: 'Password Hash Identifier', category: 'Crypto & Security', icon: '#', desc: 'Identify likely hash formats and crypt schemes from length and prefixes.', kw: ['hash', 'password', 'bcrypt', 'identifier'], render: renderSuggestedTool },
      { id: 'secure-random-tool', name: 'Secure Random Hex / Bytes', category: 'Crypto & Security', icon: '🎲', desc: 'Generate cryptographically secure random hex, bytes, and Base64 data.', kw: ['random', 'secure', 'hex', 'bytes', 'crypto'], render: renderSuggestedTool },

      // Suggested Web and Network Tools
      { id: 'dns-record-lookup', name: 'DNS Record Lookup', category: 'Web & Network', icon: '🌐', desc: 'Query public DNS-over-HTTPS for A, AAAA, CNAME, MX, TXT, NS, and SOA records.', kw: ['dns', 'a', 'aaaa', 'mx', 'txt', 'ns'], render: renderSuggestedTool },
      { id: 'whois-lookup', name: 'WHOIS / RDAP Lookup', category: 'Web & Network', icon: '📋', desc: 'Query RDAP public registration data for a domain or IP address.', kw: ['whois', 'rdap', 'domain', 'ip'], render: renderSuggestedTool },
      { id: 'ssl-certificate-checker', name: 'SSL / TLS Certificate Checker', category: 'Web & Network', icon: '🔒', desc: 'Analyze a pasted certificate or prepare a hostname for external TLS validation.', kw: ['ssl', 'tls', 'certificate', 'https'], render: renderSuggestedTool },
      { id: 'cidr-range-calculator', name: 'IPv4 / IPv6 CIDR Calculator', category: 'Web & Network', icon: '🧮', desc: 'Calculate network ranges, masks, usable hosts, and address counts with interactive prefix controls.', kw: ['cidr', 'ipv4', 'ipv6', 'subnet', 'netmask', 'broadcast'], render: renderCidrRangeCalculator },
      { id: 'http-header-analyzer', name: 'HTTP Header Analyzer', category: 'Web & Network', icon: '📨', desc: 'Parse raw HTTP headers and summarize caching, security, and content fields.', kw: ['http', 'headers', 'security', 'cors'], render: renderSuggestedTool },
      { id: 'cookie-builder-decoder', name: 'Cookie Decoder / Builder', category: 'Web & Network', icon: '🍪', desc: 'Parse Cookie and Set-Cookie headers or build common cookie attributes.', kw: ['cookie', 'set-cookie', 'header'], render: renderSuggestedTool },
      { id: 'webhook-formatter', name: 'Webhook Payload Formatter', category: 'Web & Network', icon: '🪝', desc: 'Format webhook JSON payloads and inspect headers or signature metadata.', kw: ['webhook', 'payload', 'json', 'signature'], render: renderSuggestedTool },
      { id: 'cors-header-tester', name: 'CORS Header Tester', category: 'Web & Network', icon: '↔', desc: 'Evaluate pasted CORS headers against an origin and requested method.', kw: ['cors', 'origin', 'header', 'access-control'], render: renderSuggestedTool },
      { id: 'redirect-url-analyzer', name: 'Redirect / URL Security Analyzer', category: 'Web & Network', icon: '➜', desc: 'Inspect redirect chains, URL components, credentials, tracking, and suspicious hosts.', kw: ['redirect', 'url', 'security', 'tracking'], render: renderSuggestedTool },

      // Suggested Text Tools
      { id: 'markdown-table-generator', name: 'Markdown Table Generator', category: 'Text & Generators', icon: '▦', desc: 'Build Markdown tables from CSV, TSV, or pipe-separated values.', kw: ['markdown', 'table', 'csv'], render: renderSuggestedTool },
      { id: 'lorem-data-generator', name: 'Lorem JSON / CSV / XML Generator', category: 'Text & Generators', icon: '🧪', desc: 'Generate realistic placeholder JSON, CSV, or XML documents.', kw: ['lorem', 'json', 'csv', 'xml', 'mock'], render: renderSuggestedTool },
      { id: 'csv-column-transformer', name: 'CSV Column Transformer', category: 'Text & Generators', icon: '📊', desc: 'Rename, reorder, filter, and merge CSV columns locally.', kw: ['csv', 'columns', 'transform'], render: renderSuggestedTool },
      { id: 'similar-text-finder', name: 'Duplicate / Similar Text Finder', category: 'Text & Generators', icon: '👯', desc: 'Find duplicate lines and calculate simple similarity scores.', kw: ['duplicate', 'similar', 'levenshtein'], render: renderSuggestedTool },
      { id: 'template-placeholder-generator', name: 'Template / Placeholder Generator', category: 'Text & Generators', icon: '🧩', desc: 'Replace template variables such as {{name}} and {{count}} with values.', kw: ['template', 'placeholder', 'variables'], render: renderSuggestedTool },

      // Suggested Date and Data Tools
      { id: 'date-duration-calculator', name: 'Date Duration / Business-Day Calculator', category: 'Math & Calculators', icon: '📆', desc: 'Calculate elapsed days and approximate business days between dates.', kw: ['date', 'duration', 'business days'], render: renderSuggestedTool },
      { id: 'leap-year-calculator', name: 'Leap Year & Calendar Reference', category: 'Math & Calculators', icon: '🗓️', desc: 'Check leap years and inspect the calendar structure for a year.', kw: ['leap year', 'calendar', 'date'], render: renderSuggestedTool },
      { id: 'test-data-generator', name: 'Random Test Data Generator', category: 'Text & Generators', icon: '🧪', desc: 'Generate names, emails, UUID-like IDs, addresses, phones, and JSON records.', kw: ['test data', 'fake', 'mock', 'json'], render: renderSuggestedTool },
      { id: 'timezone-meeting-planner', name: 'Timezone Meeting Planner', category: 'Math & Calculators', icon: '🌍', desc: 'Compare a meeting time across common IANA timezone names.', kw: ['timezone', 'meeting', 'utc'], render: renderSuggestedTool },

      // Suggested DevOps Tools
      { id: 'dockerfile-linter', name: 'Dockerfile Linter', category: 'Formatting & Code', icon: '🐳', desc: 'Review Dockerfile instructions for common portability and build warnings.', kw: ['docker', 'dockerfile', 'linter'], render: renderSuggestedTool },
      { id: 'docker-compose-validator', name: 'Docker Compose Validator', category: 'Formatting & Code', icon: '✓', desc: 'Perform basic Docker Compose structure and key validation.', kw: ['docker', 'compose', 'yaml'], render: renderSuggestedTool },
      { id: 'kubernetes-yaml-linter', name: 'Kubernetes YAML Linter', category: 'Formatting & Code', icon: '☸', desc: 'Check basic Kubernetes YAML shape, apiVersion, kind, metadata, and spec.', kw: ['kubernetes', 'yaml', 'linter'], render: renderSuggestedTool },
      { id: 'systemd-unit-parser', name: 'Systemd Unit Parser', category: 'Formatting & Code', icon: '⚙️', desc: 'Parse systemd INI-style unit sections and directives.', kw: ['systemd', 'unit', 'service'], render: renderSuggestedTool },
      { id: 'log-timestamp-normalizer', name: 'Log Timestamp Normalizer', category: 'Converters', icon: '📝', desc: 'Normalize timestamps in log lines to ISO 8601 or Unix milliseconds.', kw: ['logs', 'timestamp', 'normalize'], render: renderSuggestedTool },
      { id: 'devops-cheatsheet', name: 'DevOps Command Cheatsheet', category: 'Formatting & Code', icon: '📖', desc: 'Search and copy common systemd, cron, Docker, Kubernetes, and Ansible commands.', kw: ['systemd', 'cron', 'docker', 'kubectl', 'ansible', 'cheatsheet'], render: renderDevopsCheatsheet },
      { id: 'shell-command-escape', name: 'Shell Command Escape Tool', category: 'Converters', icon: '$', desc: 'Quote arguments safely for POSIX shell and display shell-safe text.', kw: ['shell', 'escape', 'bash', 'quote'], render: renderSuggestedTool },
      { id: 'nginx-apache-parser', name: 'Nginx / Apache Config Parser', category: 'Formatting & Code', icon: '🌐', desc: 'Inspect common server directives, redirects, and virtual-host blocks.', kw: ['nginx', 'apache', 'config', 'redirect'], render: renderSuggestedTool },
      { id: 'terraform-variable-formatter', name: 'Terraform Variable Formatter', category: 'Formatting & Code', icon: 'T', desc: 'Format Terraform variable declarations and convert JSON variable values.', kw: ['terraform', 'tfvars', 'variables'], render: renderSuggestedTool },

      // Suggested Media and File Tools
      { id: 'image-metadata-viewer', name: 'Image Metadata / Pixel Viewer', category: 'Converters', icon: '🖼️', desc: 'Inspect local image dimensions, MIME type, size, and pixel sampling.', kw: ['image', 'metadata', 'pixel', 'mime'], render: renderSuggestedTool },
      { id: 'image-resizer-converter', name: 'Image Resizer / Format Converter', category: 'Converters', icon: '↔', desc: 'Resize local images and export PNG, JPEG, or WebP in the browser.', kw: ['image', 'resize', 'convert', 'png', 'webp'], render: renderSuggestedTool },
      { id: 'svg-optimizer', name: 'SVG Optimizer / Formatter', category: 'Formatting & Code', icon: '◆', desc: 'Minify, pretty-print, and remove comments or XML declarations from SVG.', kw: ['svg', 'optimizer', 'format'], render: renderSuggestedTool },
      { id: 'image-palette-inspector', name: 'Image Palette / Pixel Inspector', category: 'Converters', icon: '🎨', desc: 'Extract dominant colors and inspect pixels from a local image.', kw: ['image', 'palette', 'pixel', 'color'], render: renderSuggestedTool },
      { id: 'pdf-inspector', name: 'PDF Metadata / Text Inspector', category: 'Converters', icon: 'PDF', desc: 'Inspect local PDF metadata and basic header text without uploading.', kw: ['pdf', 'metadata', 'text'], render: renderSuggestedTool },
      { id: 'file-signature-inspector', name: 'File Signature / Hex Inspector', category: 'Converters', icon: '0x', desc: 'Inspect local file MIME, size, magic bytes, and hexadecimal prefixes.', kw: ['file', 'magic', 'signature', 'hex'], render: renderSuggestedTool },
      { id: 'archive-inspector', name: 'ZIP / TAR Archive Inspector', category: 'Converters', icon: '📦', desc: 'Inspect local ZIP metadata or TAR/ZIP signatures and archive file headers.', kw: ['zip', 'tar', 'archive', 'inspect'], render: renderSuggestedTool },
      { id: 'batch-checksum-calculator', name: 'Batch Checksum Calculator', category: 'Crypto & Security', icon: '✔️', desc: 'Calculate SHA-256/SHA-512-style fingerprints for local files and pasted lists.', kw: ['checksum', 'batch', 'sha256', 'sha512'], render: renderSuggestedTool }
    ];

    function getFilteredTools() {
      const q = state.searchQuery.trim().toLowerCase();
      if (!q) return TOOLS;
      return TOOLS.filter(t =>
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q) ||
        t.kw.some(k => k.toLowerCase().includes(q))
      );
    }

    function renderSidebar() {
      const nav = document.getElementById('sidebar-nav');
      const badge = document.getElementById('tool-count-badge');
      badge.textContent = `${TOOLS.length} tools`;

      const filtered = getFilteredTools();
      let html = `
        <div>
          <button onclick="selectTool('home')" class="nav-btn ${state.activeToolId === 'home' ? 'is-active' : ''}">
            <span style="width:20px;text-align:center;">🏠</span>
            <span>All Tools</span>
          </button>
        </div>
      `;

      const favs = TOOLS.filter(t => state.favorites.includes(t.id) && filtered.some(f => f.id === t.id));
      if (favs.length > 0 && !state.searchQuery.trim()) {
        html += `
          <div>
            <div style="padding:0 12px 6px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;opacity:0.55;">Favorites</div>
            <div style="display:flex;flex-direction:column;gap:2px;">
              ${favs.map(renderNavBtn).join('')}
            </div>
          </div>
        `;
      }

      CATEGORIES.forEach(cat => {
        const items = filtered.filter(t => t.category === cat);
        if (!items.length) return;
        html += `
          <div>
            <div style="padding:0 12px 6px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;opacity:0.55;">${escapeHtml(cat)}</div>
            <div style="display:flex;flex-direction:column;gap:2px;">
              ${items.map(renderNavBtn).join('')}
            </div>
          </div>
        `;
      });

      if (!filtered.length) {
        html += `<div style="padding:20px 12px;text-align:center;font-size:12px;opacity:0.65;">No tools match "${escapeHtml(state.searchQuery)}"</div>`;
      }

      nav.innerHTML = html;
    }

    function renderNavBtn(tool) {
      const active = state.activeToolId === tool.id;
      return `
        <button onclick="selectTool('${tool.id}')" class="nav-btn ${active ? 'is-active' : ''}">
          <span style="width:20px;text-align:center;font-family:monospace;font-size:12px;flex-shrink:0;">${escapeHtml(tool.icon)}</span>
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(tool.name)}</span>
        </button>
      `;
    }

    function updateTopbar() {
      const crumb = document.getElementById('topbar-breadcrumb');
      const favBtn = document.getElementById('fav-toggle-btn');

      if (state.activeToolId === 'home') {
        favBtn.style.display = 'none';
        crumb.innerHTML = `<span style="font-weight:600;">All Developer Tools</span>`;
        return;
      }

      const tool = TOOLS.find(t => t.id === state.activeToolId);
      if (!tool) return;

      favBtn.style.display = 'inline-flex';
      const isFav = state.favorites.includes(tool.id);
      document.getElementById('fav-icon').textContent = isFav ? '★' : '☆';
      document.getElementById('fav-label').textContent = isFav ? 'Favorited' : 'Favorite';

      crumb.innerHTML = `
        <button onclick="selectTool('home')" style="background:none;border:0;color:inherit;opacity:0.7;cursor:pointer;padding:0;">Home</button>
        <span style="opacity:0.45;">/</span>
        <span style="font-size:12px;padding:2px 8px;border-radius:6px;background:rgba(148,163,184,0.14);">${escapeHtml(tool.category)}</span>
        <span style="opacity:0.45;">/</span>
        <span style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(tool.name)}</span>
      `;
    }

    function toggleCurrentFavorite() {
      if (state.activeToolId === 'home') return;
      const id = state.activeToolId;
      if (state.favorites.includes(id)) {
        state.favorites = state.favorites.filter(x => x !== id);
        showToast('Removed from favorites');
      } else {
        state.favorites.unshift(id);
        showToast('Added to favorites');
      }
      saveJson(STORAGE_KEYS.FAVORITES, state.favorites);
      updateTopbar();
      renderSidebar();
    }

    function selectTool(id) {
      state.activeToolId = id;
      if (id !== 'home') {
        state.recent = [id, ...state.recent.filter(x => x !== id)].slice(0, 8);
        saveJson(STORAGE_KEYS.RECENT, state.recent);
      }
      renderSidebar();
      updateTopbar();
      renderMain();
      toggleSidebar(false);
      document.getElementById('main-content').scrollTop = 0;
    }

    function handleSearch(val) {
      state.searchQuery = val;
      renderSidebar();
      if (state.activeToolId === 'home') renderHome();
    }

    function syncHomeSearch(val) {
      state.searchQuery = val;
      const sbInput = document.getElementById('sidebar-search');
      if (sbInput) sbInput.value = val;
      renderSidebar();
      renderHome();
    }

    function renderMain() {
      if (state.activeToolId === 'home') {
        renderHome();
        return;
      }
      const tool = TOOLS.find(t => t.id === state.activeToolId);
      const main = document.getElementById('main-content');
      if (!tool) {
        renderHome();
        return;
      }

      main.innerHTML = `
        <div style="max-width:980px;margin:0 auto;">
          <div style="margin-bottom:22px;padding-bottom:16px;border-bottom:1px solid rgba(148,163,184,0.18);">
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="width:36px;height:36px;border-radius:11px;background:rgba(16,185,129,0.15);color:#10b981;display:inline-flex;align-items:center;justify-content:center;font-family:monospace;font-weight:700;">${escapeHtml(tool.icon)}</span>
              <h1 style="margin:0;font-size:24px;font-weight:700;">${escapeHtml(tool.name)}</h1>
            </div>
            <p style="margin:8px 0 0;font-size:14px;opacity:0.75;">${escapeHtml(tool.desc)}</p>
          </div>
          <div id="tool-mount"></div>
        </div>
      `;

      tool.render(document.getElementById('tool-mount'));
    }

    function renderCard(tool) {
      const isFav = state.favorites.includes(tool.id);
      return `
        <div onclick="selectTool('${tool.id}')" class="tool-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
            <span style="width:36px;height:36px;border-radius:10px;background:rgba(16,185,129,0.12);color:#10b981;display:inline-flex;align-items:center;justify-content:center;font-family:monospace;font-weight:700;font-size:13px;">${escapeHtml(tool.icon)}</span>
            <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(148,163,184,0.14);opacity:0.85;">${isFav ? '★ ' : ''}${escapeHtml(tool.category)}</span>
          </div>
          <div style="font-weight:600;font-size:15px;">${escapeHtml(tool.name)}</div>
          <div style="margin-top:5px;font-size:12.5px;opacity:0.7;line-height:1.45;">${escapeHtml(tool.desc)}</div>
        </div>
      `;
    }

    function renderHome() {
      const main = document.getElementById('main-content');
      const filtered = getFilteredTools();
      const q = state.searchQuery.trim();

      let html = `
        <div style="max-width:1180px;margin:0 auto;display:flex;flex-direction:column;gap:28px;">
          <div class="tool-panel" style="background:linear-gradient(135deg,rgba(16,185,129,0.12),rgba(13,148,136,0.04));border-color:rgba(16,185,129,0.28);padding:24px;">
            <div style="font-size:12px;font-weight:600;color:#10b981;margin-bottom:8px;">⚡ ${TOOLS.length} CLIENT-SIDE DEVELOPER UTILITIES</div>
            <h1 style="margin:0;font-size:26px;font-weight:700;">Everyday utilities for engineering &amp; IT tasks</h1>
            <p style="margin:8px 0 16px;font-size:14px;opacity:0.78;max-width:660px;">Formatters, encoders, converters, generators, subnet/permission calculators, and text inspectors running directly in your browser.</p>
            <input type="text" value="${escapeHtml(state.searchQuery)}" oninput="syncHomeSearch(this.value)" placeholder="Search by tool name, format, or keyword (e.g. json, base64, hmac, cidr, cron)..." class="ui-input" style="max-width:460px;font-family:inherit;" />
          </div>
      `;

      if (!q && state.favorites.length) {
        const favTools = TOOLS.filter(t => state.favorites.includes(t.id));
        html += `
          <section>
            <h2 style="margin:0 0 12px;font-size:13px;text-transform:uppercase;letter-spacing:0.06em;opacity:0.65;">★ Favorites</h2>
            <div class="grid-cards">${favTools.map(renderCard).join('')}</div>
          </section>
        `;
      }

      if (!q && state.recent.length) {
        const recentTools = state.recent.map(id => TOOLS.find(t => t.id === id)).filter(Boolean);
        if (recentTools.length) {
          html += `
            <section>
              <h2 style="margin:0 0 12px;font-size:13px;text-transform:uppercase;letter-spacing:0.06em;opacity:0.65;">🕒 Recently Used</h2>
              <div class="grid-cards">${recentTools.map(renderCard).join('')}</div>
            </section>
          `;
        }
      }

      if (q) {
        html += `
          <section>
            <h2 style="margin:0 0 12px;font-size:13px;text-transform:uppercase;letter-spacing:0.06em;opacity:0.65;">Search Results (${filtered.length})</h2>
            ${filtered.length
              ? `<div class="grid-cards">${filtered.map(renderCard).join('')}</div>`
              : `<div class="tool-panel" style="text-align:center;padding:36px;opacity:0.7;">No matching tools found for "${escapeHtml(q)}".</div>`
            }
          </section>
        `;
      } else {
        CATEGORIES.forEach(cat => {
          const items = TOOLS.filter(t => t.category === cat);
          html += `
            <section>
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
                <h2 style="margin:0;font-size:13px;text-transform:uppercase;letter-spacing:0.06em;opacity:0.65;">${escapeHtml(cat)}</h2>
                <span style="font-size:12px;opacity:0.55;">${items.length}</span>
              </div>
              <div class="grid-cards">${items.map(renderCard).join('')}</div>
            </section>
          `;
        });
      }

      html += `</div>`;
      main.innerHTML = html;
    }

    function fieldLabel(text) {
      return `<div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;opacity:0.65;margin-bottom:6px;">${escapeHtml(text)}</div>`;
    }

    function renderTokenGenerator(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:16px;">
          <div class="grid-4">
            <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;"><input id="tok-u" type="checkbox" checked> Uppercase (A-Z)</label>
            <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;"><input id="tok-l" type="checkbox" checked> Lowercase (a-z)</label>
            <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;"><input id="tok-n" type="checkbox" checked> Digits (0-9)</label>
            <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;"><input id="tok-s" type="checkbox"> Symbols (!@#)</label>
          </div>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <span style="font-size:13px;">Length: <strong id="tok-len-v">32</strong></span>
            <input id="tok-len" type="range" min="4" max="128" value="32" style="width:220px;">
            <button id="tok-gen" class="btn-pri">Generate</button>
            <button id="tok-copy" class="btn-sec">Copy</button>
          </div>
          <div>
            ${fieldLabel('Generated Token')}
            <textarea id="tok-out" rows="3" readonly class="ui-textarea"></textarea>
          </div>
        </div>
      `;
      const lenEl = document.getElementById('tok-len');
      const lenV = document.getElementById('tok-len-v');
      const out = document.getElementById('tok-out');
      function gen() {
        const len = Number(lenEl.value);
        lenV.textContent = len;
        let pool = '';
        if (document.getElementById('tok-u').checked) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        if (document.getElementById('tok-l').checked) pool += 'abcdefghijklmnopqrstuvwxyz';
        if (document.getElementById('tok-n').checked) pool += '0123456789';
        if (document.getElementById('tok-s').checked) pool += '!@#$%^&*()-_=+[]{};:,.?';
        if (!pool) { out.value = ''; showToast('Select at least one character set', true); return; }
        const rnd = new Uint32Array(len);
        crypto.getRandomValues(rnd);
        let s = '';
        for (let i = 0; i < len; i++) s += pool[rnd[i] % pool.length];
        out.value = s;
      }
      ['tok-u', 'tok-l', 'tok-n', 'tok-s', 'tok-len'].forEach(id => document.getElementById(id).addEventListener('input', gen));
      document.getElementById('tok-gen').addEventListener('click', gen);
      document.getElementById('tok-copy').addEventListener('click', () => copyText(out.value, 'Token copied'));
      gen();
    }

    function renderHashText(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:14px;">
          <div>
            ${fieldLabel('Input Text')}
            <textarea id="h-in" rows="3" class="ui-textarea">Hello developer!</textarea>
          </div>
          ${['MD5', 'SHA-1', 'SHA-256', 'SHA-512'].map(alg => `
            <div style="padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                <span style="font-size:12px;font-weight:700;color:#10b981;">${alg}</span>
                <button onclick="copyText(document.getElementById('h-${alg.toLowerCase()}').value, '${alg} copied')" class="btn-sec" style="padding:3px 9px;font-size:11.5px;">Copy</button>
              </div>
              <input id="h-${alg.toLowerCase()}" type="text" readonly class="ui-input" style="border:0;padding:2px 0;background:transparent;">
            </div>
          `).join('')}
        </div>
      `;
      const inp = document.getElementById('h-in');
      const outputs = ['h-md5', 'h-sha-1', 'h-sha-256', 'h-sha-512'].map(id => document.getElementById(id));
      async function run() {
        const t = inp.value;
        outputs[0].value = md5(t);
        outputs[1].value = await shaDigest('SHA-1', t);
        if (!inp.isConnected) return;
        outputs[2].value = await shaDigest('SHA-256', t);
        if (!inp.isConnected) return;
        outputs[3].value = await shaDigest('SHA-512', t);
      }
      inp.addEventListener('input', run);
      run();
    }

    function renderUuidGenerator(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:14px;">
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;">
            <label style="font-size:13px;">Count: <input id="u-qty" type="number" min="1" max="100" value="5" class="ui-input" style="width:76px;display:inline-block;"></label>
            <label style="font-size:13px;cursor:pointer;"><input id="u-up" type="checkbox"> Uppercase</label>
            <label style="font-size:13px;cursor:pointer;"><input id="u-hy" type="checkbox" checked> Hyphens</label>
            <button id="u-gen" class="btn-pri">Generate</button>
            <button id="u-nil" class="btn-sec">NIL UUID</button>
            <button id="u-copy" class="btn-sec">Copy All</button>
          </div>
          <textarea id="u-out" rows="7" readonly class="ui-textarea"></textarea>
        </div>
      `;
      const out = document.getElementById('u-out');
      function v4() {
        if (crypto && crypto.randomUUID) return crypto.randomUUID();
        const b = new Uint8Array(16);
        crypto.getRandomValues(b);
        b[6] = (b[6] & 0x0f) | 0x40;
        b[8] = (b[8] & 0x3f) | 0x80;
        const h = bytesToHex(b);
        return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;
      }
      function gen() {
        const n = Math.min(100, Math.max(1, Number(document.getElementById('u-qty').value) || 1));
        const up = document.getElementById('u-up').checked;
        const hy = document.getElementById('u-hy').checked;
        const arr = [];
        for (let i = 0; i < n; i++) {
          let s = v4();
          if (!hy) s = s.replace(/-/g, '');
          if (up) s = s.toUpperCase();
          arr.push(s);
        }
        out.value = arr.join('\n');
      }
      ['u-qty', 'u-up', 'u-hy'].forEach(id => document.getElementById(id).addEventListener('input', gen));
      document.getElementById('u-gen').addEventListener('click', gen);
      document.getElementById('u-nil').addEventListener('click', () => { out.value = '00000000-0000-0000-0000-000000000000'; });
      document.getElementById('u-copy').addEventListener('click', () => copyText(out.value, 'UUIDs copied'));
      gen();
    }

    function renderJwtDecoder(mount) {
      const sample = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzQyIiwibmFtZSI6IkRldiIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTczMDAwMDAwMH0.sig';
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:14px;">
          <div>
            ${fieldLabel('JWT Token')}
            <textarea id="j-in" rows="3" class="ui-textarea">${sample}</textarea>
          </div>
          <div id="j-meta" style="font-size:12.5px;"></div>
          <div class="grid-2">
            <div>${fieldLabel('Header')}<textarea id="j-h" rows="8" readonly class="ui-textarea"></textarea></div>
            <div>${fieldLabel('Payload')}<textarea id="j-p" rows="8" readonly class="ui-textarea"></textarea></div>
          </div>
        </div>
      `;
      function part(p) {
        if (!p) throw new Error('Empty segment');
        const b64 = p.replace(/-/g, '+').replace(/_/g, '/');
        const pad = b64.length % 4 ? '='.repeat(4 - (b64.length % 4)) : '';
        return JSON.stringify(JSON.parse(bytesToUtf8(base64ToBytes(b64 + pad))), null, 2);
      }
      const inp = document.getElementById('j-in');
      function decode() {
        const meta = document.getElementById('j-meta');
        const hEl = document.getElementById('j-h');
        const pEl = document.getElementById('j-p');
        const parts = inp.value.trim().split('.');
        if (parts.length < 2) {
          hEl.value = '';
          pEl.value = '';
          meta.innerHTML = `<span style="opacity:0.7;">Enter a JWT with header.payload[.signature]</span>`;
          return;
        }
        try {
          hEl.value = part(parts[0]);
          const pay = part(parts[1]);
          pEl.value = pay;
          const obj = JSON.parse(pay);
          const notes = [];
          if (obj.iat) notes.push('iat: ' + new Date(obj.iat * 1000).toISOString());
          if (obj.exp) notes.push('exp: ' + new Date(obj.exp * 1000).toISOString() + (Date.now() >= obj.exp * 1000 ? ' [EXPIRED]' : ' [VALID]'));
          meta.innerHTML = `<span style="color:#10b981;">✓ Decoded${notes.length ? ' — ' + escapeHtml(notes.join(' | ')) : ''}</span>`;
        } catch (e) {
          meta.innerHTML = `<span style="color:#ef4444;">✕ ${escapeHtml(e.message)}</span>`;
        }
      }
      inp.addEventListener('input', decode);
      decode();
    }

    function renderHmacGenerator(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:14px;">
          <div class="grid-2">
            <div>${fieldLabel('Secret Key')}<input id="hm-key" type="text" value="super-secret-key" class="ui-input"></div>
            <div>
              ${fieldLabel('Algorithm')}
              <select id="hm-alg" class="ui-select">
                <option value="SHA-256" selected>HMAC-SHA-256</option>
                <option value="SHA-512">HMAC-SHA-512</option>
                <option value="SHA-1">HMAC-SHA-1</option>
              </select>
            </div>
          </div>
          <div>${fieldLabel('Message')}<textarea id="hm-msg" rows="3" class="ui-textarea">payload-data-to-sign</textarea></div>
          <div>
            ${fieldLabel('Signature (Hex)')}
            <div style="display:flex;gap:8px;">
              <input id="hm-out" type="text" readonly class="ui-input">
              <button onclick="copyText(document.getElementById('hm-out').value, 'HMAC copied')" class="btn-sec">Copy</button>
            </div>
          </div>
        </div>
      `;
      async function sign() {
        const out = document.getElementById('hm-out');
        if (!window.crypto || !window.crypto.subtle) {
          out.value = 'Requires HTTPS or localhost';
          return;
        }
        const keyBytes = utf8ToBytes(document.getElementById('hm-key').value);
        const msgBytes = utf8ToBytes(document.getElementById('hm-msg').value);
        const hashName = document.getElementById('hm-alg').value;
        const cryptoKey = await window.crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: hashName }, false, ['sign']);
        if (!out.isConnected) return;
        const sig = await window.crypto.subtle.sign('HMAC', cryptoKey, msgBytes);
        if (!out.isConnected) return;
        out.value = bytesToHex(new Uint8Array(sig));
      }
      ['hm-key', 'hm-alg', 'hm-msg'].forEach(id => document.getElementById(id).addEventListener('input', sign));
      sign();
    }

    function renderPasswordStrength(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:14px;">
          <div>${fieldLabel('Password to Evaluate')}<input id="ps-in" type="text" value="Tr0ub4dor&3-CorrectHorse!" class="ui-input"></div>
          <div id="ps-res" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;"></div>
        </div>
      `;
      const inp = document.getElementById('ps-in');
      const res = document.getElementById('ps-res');
      function evalPw() {
        const p = inp.value;
        let pool = 0;
        if (/[a-z]/.test(p)) pool += 26;
        if (/[A-Z]/.test(p)) pool += 26;
        if (/[0-9]/.test(p)) pool += 10;
        if (/[^a-zA-Z0-9]/.test(p)) pool += 32;
        const entropy = p.length && pool ? (p.length * Math.log2(pool)).toFixed(1) : '0.0';
        const score = Math.min(100, Math.round(Number(entropy)));
        const rating = score >= 80 ? 'Strong' : score >= 55 ? 'Moderate' : 'Weak';
        res.innerHTML = [
          ['Length', p.length + ' chars'],
          ['Charset Pool', pool + ' symbols'],
          ['Est. Entropy', entropy + ' bits'],
          ['Rating', rating]
        ].map(([k, v]) => `<div style="padding:12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);"><div style="font-size:11px;opacity:0.6;">${k}</div><div style="font-size:17px;font-weight:700;font-family:monospace;margin-top:3px;">${escapeHtml(String(v))}</div></div>`).join('');
      }
      inp.addEventListener('input', evalPw);
      evalPw();
    }

    function renderBase64Converter(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div>${fieldLabel('Encoding format')}<select id="b64-mode" class="ui-select"><option value="standard">Standard Base64 (with padding)</option><option value="url">Base64URL (URL-safe, no padding)</option></select></div>
          <div class="grid-2">
            <div>${fieldLabel('UTF-8 Text')}<textarea id="b64-t" rows="7" class="ui-textarea">Hello, world!</textarea></div>
            <div><div id="b64-output-label">${fieldLabel('Base64')}</div><textarea id="b64-e" rows="7" class="ui-textarea"></textarea></div>
          </div>
          <div id="b64-err" style="font-size:12px;color:#ef4444;"></div>
          <div style="font-size:12px;opacity:0.68;">Base64URL replaces + and / with - and _ and omits trailing padding, as used in JWTs.</div>
        </div>
      `;
      const t = document.getElementById('b64-t');
      const e = document.getElementById('b64-e');
      const mode = document.getElementById('b64-mode');
      const err = document.getElementById('b64-err');
      const outputLabel = document.getElementById('b64-output-label');
      function encode(text) {
        const encoded = bytesToBase64(utf8ToBytes(text));
        return mode.value === 'url'
          ? encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
          : encoded;
      }
      function decode(encoded) {
        if (mode.value !== 'url') return bytesToUtf8(base64ToBytes(encoded));
        const normalized = encoded.trim().replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
        const padded = normalized + '='.repeat((4 - normalized.length % 4) % 4);
        return bytesToUtf8(base64ToBytes(padded));
      }
      function updateEncoded() {
        err.textContent = '';
        e.value = encode(t.value);
      }
      t.addEventListener('input', updateEncoded);
      e.addEventListener('input', () => {
        try { t.value = decode(e.value); err.textContent = ''; }
        catch { err.textContent = mode.value === 'url' ? 'Invalid Base64URL' : 'Invalid Base64'; }
      });
      mode.addEventListener('change', () => {
        outputLabel.innerHTML = fieldLabel(mode.value === 'url' ? 'Base64URL' : 'Base64');
        updateEncoded();
      });
      updateEncoded();
    }

    function renderBaseConverter(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-2">
            <div>${fieldLabel('Binary (Base 2)')}<input id="ib-2" type="text" value="1100100" class="ui-input"></div>
            <div>${fieldLabel('Octal (Base 8)')}<input id="ib-8" type="text" class="ui-input"></div>
            <div>${fieldLabel('Decimal (Base 10)')}<input id="ib-10" type="text" class="ui-input"></div>
            <div>${fieldLabel('Hex (Base 16)')}<input id="ib-16" type="text" class="ui-input"></div>
          </div>
          <div id="ib-err" style="font-size:12px;color:#ef4444;"></div>
        </div>
      `;
      const bases = [2, 8, 10, 16];
      const err = document.getElementById('ib-err');
      function update(src) {
        const raw = document.getElementById('ib-' + src).value.trim().replace(/^0[xXoObB]/, '');
        if (!raw) { bases.forEach(b => { if (b !== src) document.getElementById('ib-' + b).value = ''; }); err.textContent = ''; return; }
        try {
          const pref = src === 16 ? '0x' : src === 8 ? '0o' : src === 2 ? '0b' : '';
          const n = BigInt(pref + raw);
          err.textContent = '';
          bases.forEach(b => {
            if (b === src) return;
            const s = n.toString(b);
            document.getElementById('ib-' + b).value = b === 16 ? s.toUpperCase() : s;
          });
        } catch {
          err.textContent = `Invalid base-${src} integer`;
        }
      }
      bases.forEach(b => document.getElementById('ib-' + b).addEventListener('input', () => update(b)));
      update(2);
    }

    function renderColorConverter(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;">
          <div id="cc-sw" style="width:84px;height:84px;border-radius:16px;border:1px solid rgba(148,163,184,0.3);"></div>
          <div class="grid-3" style="flex:1;min-width:240px;">
            <div>
              ${fieldLabel('HEX')}
              <div style="display:flex;gap:8px;align-items:center;">
                <input id="cc-pk" type="color" value="#10b981" style="width:40px;height:38px;border:0;background:none;cursor:pointer;">
                <input id="cc-hx" type="text" value="#10B981" class="ui-input">
              </div>
            </div>
            <div>${fieldLabel('RGB')}<input id="cc-rgb" type="text" readonly class="ui-input"></div>
            <div>${fieldLabel('HSL')}<input id="cc-hsl" type="text" readonly class="ui-input"></div>
          </div>
        </div>
      `;
      const pk = document.getElementById('cc-pk');
      const hx = document.getElementById('cc-hx');
      const sw = document.getElementById('cc-sw');
      function sync(val) {
        const m = val.trim().replace('#', '');
        if (!/^[0-9a-fA-F]{6}$/.test(m)) return;
        const norm = '#' + m.toUpperCase();
        pk.value = norm;
        sw.style.background = norm;
        const r = parseInt(m.slice(0, 2), 16), g = parseInt(m.slice(2, 4), 16), b = parseInt(m.slice(4, 6), 16);
        document.getElementById('cc-rgb').value = `rgb(${r}, ${g}, ${b})`;
        const rn = r / 255, gn = g / 255, bn = b / 255;
        const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
        let h = 0, s = 0;
        const l = (max + min) / 2;
        if (max !== min) {
          const d = max - min;
          s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
          if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
          else if (max === gn) h = (bn - rn) / d + 2;
          else h = (rn - gn) / d + 4;
          h /= 6;
        }
        document.getElementById('cc-hsl').value = `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
      }
      pk.addEventListener('input', () => { hx.value = pk.value.toUpperCase(); sync(pk.value); });
      hx.addEventListener('input', () => sync(hx.value));
      sync('#10B981');
    }

    function renderJsonYaml(mount) {
      const sample = JSON.stringify({ service: 'api', port: 8080, tags: ['v1', 'json'], enabled: true }, null, 2);
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="jy-y" class="btn-pri">JSON → YAML</button>
            <button id="jy-j" class="btn-sec">YAML → JSON</button>
            <button onclick="copyText(document.getElementById('jy-yaml').value, 'YAML copied')" class="btn-sec">Copy YAML</button>
          </div>
          <div class="grid-2">
            <div>${fieldLabel('JSON')}<textarea id="jy-json" rows="11" class="ui-textarea">${sample}</textarea></div>
            <div>${fieldLabel('YAML')}<textarea id="jy-yaml" rows="11" class="ui-textarea"></textarea></div>
          </div>
          <div id="jy-err" style="font-size:12px;color:#ef4444;"></div>
        </div>
      `;
      const jEl = document.getElementById('jy-json');
      const yEl = document.getElementById('jy-yaml');
      const err = document.getElementById('jy-err');
      function toYaml(v, ind = 0) {
        const pad = '  '.repeat(ind);
        if (v === null || typeof v === 'boolean' || typeof v === 'number') return String(v);
        if (typeof v === 'string') return /[:#\n\r\[\]{}]/.test(v) || v.trim() !== v ? JSON.stringify(v) : v;
        if (Array.isArray(v)) {
          if (!v.length) return '[]';
          return v.map(x => {
            if (x && typeof x === 'object') {
              return `${pad}-\n${toYaml(x, ind + 1)}`;
            }
            return `${pad}- ${toYaml(x, ind + 1)}`;
          }).join('\n');
        }
        const entries = Object.entries(v);
        if (!entries.length) return '{}';
        return entries.map(([k, val]) => {
          if (val && typeof val === 'object') {
            return `${pad}${k}:\n${toYaml(val, ind + 1)}`;
          }
          return `${pad}${k}: ${toYaml(val, ind)}`;
        }).join('\n');
      }
      function parseScalar(s) {
        if (s === 'true') return true;
        if (s === 'false') return false;
        if (s === 'null' || s === '~') return null;
        if (s === '[]') return [];
        if (s === '{}') return {};
        if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
        if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
          try { return JSON.parse(s); } catch { return s.slice(1, -1); }
        }
        return s;
      }
      function fromYaml(txt) {
        const lines = txt.split(/\r?\n/).filter(l => l.trim() && !l.trim().startsWith('#'));
        if (!lines.length) return {};
        const root = lines[0].trim().startsWith('- ') || lines[0].trim() === '-' ? [] : {};
        const stack = [{ indent: -1, ref: root }];
        for (let i = 0; i < lines.length; i++) {
          const indent = lines[i].match(/^\s*/)[0].length;
          const tr = lines[i].trim();
          while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop();
          const cur = stack[stack.length - 1].ref;
          if (tr === '-' || tr.startsWith('- ')) {
            const rest = tr === '-' ? '' : tr.slice(2).trim();
            if (Array.isArray(cur)) {
              if (!rest) {
                const nextObj = {};
                cur.push(nextObj);
                stack.push({ indent, ref: nextObj });
              } else {
                cur.push(parseScalar(rest));
              }
            }
          } else {
            const idx = tr.indexOf(':');
            if (idx === -1) throw new Error('Invalid YAML line: ' + tr);
            const k = tr.slice(0, idx).trim();
            const rest = tr.slice(idx + 1).trim();
            if (!rest) {
              const next = (lines[i + 1] && (lines[i + 1].trim().startsWith('- ') || lines[i + 1].trim() === '-')) ? [] : {};
              cur[k] = next;
              stack.push({ indent, ref: next });
            } else {
              cur[k] = parseScalar(rest);
            }
          }
        }
        return root;
      }
      document.getElementById('jy-y').addEventListener('click', () => {
        try { yEl.value = toYaml(JSON.parse(jEl.value)); err.textContent = ''; }
        catch (e) { err.textContent = e.message; }
      });
      document.getElementById('jy-j').addEventListener('click', () => {
        try { jEl.value = JSON.stringify(fromYaml(yEl.value), null, 2); err.textContent = ''; }
        catch (e) { err.textContent = e.message; }
      });
      document.getElementById('jy-y').click();
    }

    function renderJsonCsv(mount) {
      const sample = JSON.stringify([{ id: 1, name: 'Alice', role: 'Admin' }, { id: 2, name: 'Bob', role: 'User' }], null, 2);
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div>${fieldLabel('Delimited format')}<select id="jc-format" class="ui-select"><option value="csv">CSV (comma-separated)</option><option value="tsv">TSV (tab-separated)</option></select></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="jc-to-csv" class="btn-pri">JSON → CSV</button>
            <button id="jc-to-json" class="btn-sec">CSV → JSON</button>
            <button id="jc-copy" type="button" class="btn-sec">Copy table</button>
            <button id="jc-download" type="button" class="btn-sec">Download table</button>
          </div>
          <div class="grid-2">
            <div>${fieldLabel('JSON Array')}<textarea id="jc-json" rows="10" class="ui-textarea">${sample}</textarea></div>
            <div><div id="jc-format-label">${fieldLabel('CSV')}</div><textarea id="jc-csv" rows="10" class="ui-textarea"></textarea></div>
          </div>
          <div id="jc-status" role="status" aria-live="polite" style="font-size:12px;opacity:.78;"></div>
          <div id="jc-err" role="alert" style="font-size:12px;color:#ef4444;"></div>
        </div>
      `;
      const jEl = document.getElementById('jc-json');
      const cEl = document.getElementById('jc-csv');
      const format = document.getElementById('jc-format');
      const err = document.getElementById('jc-err');
      const status = document.getElementById('jc-status');
      const copyButton = document.getElementById('jc-copy');
      const downloadButton = document.getElementById('jc-download');
      const delimiter = () => format.value === 'csv' ? ',' : '\t';
      const formatLabel = () => format.value.toUpperCase();
      function encodeCell(value) {
        const text = value == null ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value);
        const separator = delimiter();
        return text.includes(separator) || /["\r\n]/.test(text)
          ? `"${text.replace(/"/g, '""')}"`
          : text;
      }
      function parseDelimitedRows(text) {
        const rows = [];
        let row = [];
        let value = '';
        let quoted = false;
        let closedQuote = false;
        let recordStarted = false;
        let endedWithNewline = false;
        const separator = delimiter();
        const finishRow = () => {
          row.push(value);
          if (recordStarted || row.some(cell => cell !== '')) rows.push(row);
          row = [];
          value = '';
          closedQuote = false;
          recordStarted = false;
        };
        for (let index = 0; index < text.length; index++) {
          const character = text[index];
          if (quoted) {
            if (character === '"' && text[index + 1] === '"') {
              value += '"';
              index++;
            } else if (character === '"') {
              quoted = false;
              closedQuote = true;
            } else {
              value += character;
            }
            recordStarted = true;
            endedWithNewline = false;
            continue;
          }
          if (closedQuote && character !== separator && character !== '\r' && character !== '\n') {
            throw new Error('Unexpected text after a quoted field.');
          }
          if (character === separator) {
            row.push(value);
            value = '';
            closedQuote = false;
            recordStarted = true;
            endedWithNewline = false;
          } else if (character === '\r' || character === '\n') {
            finishRow();
            if (character === '\r' && text[index + 1] === '\n') index++;
            endedWithNewline = true;
          } else if (character === '"' && value === '') {
            quoted = true;
            recordStarted = true;
            endedWithNewline = false;
          } else if (character === '"') {
            throw new Error('A quote inside a field must be doubled or the field must be quoted.');
          } else {
            value += character;
            recordStarted = true;
            endedWithNewline = false;
          }
        }
        if (quoted) throw new Error('A quoted field is not closed.');
        if (!endedWithNewline || value !== '' || row.length) finishRow();
        return rows;
      }
      function updateLabels() {
        const label = formatLabel();
        document.getElementById('jc-format-label').innerHTML = fieldLabel(label);
        document.getElementById('jc-to-csv').textContent = `JSON → ${label}`;
        document.getElementById('jc-to-json').textContent = `${label} → JSON`;
      }
      function convertJsonToDelimited() {
        cEl.value = '';
        copyButton.disabled = true;
        downloadButton.disabled = true;
        try {
          const arr = JSON.parse(jEl.value);
          if (!Array.isArray(arr)) throw new Error('Enter a JSON array of objects.');
          if (!arr.length) throw new Error('Add at least one object to the JSON array.');
          if (arr.some(row => row === null || typeof row !== 'object' || Array.isArray(row))) {
            throw new Error('Every row must be a JSON object.');
          }
          const columns = Array.from(new Set(arr.flatMap(row => Object.keys(row))));
          if (!columns.length) throw new Error('Each object must contain at least one property.');
          cEl.value = [columns.map(encodeCell).join(delimiter()), ...arr.map(row =>
            columns.map(column => encodeCell(row[column])).join(delimiter())
          )].join('\r\n');
          err.textContent = '';
          status.textContent = `Converted ${arr.length} rows and ${columns.length} columns to ${formatLabel()}.`;
          copyButton.disabled = false;
          downloadButton.disabled = false;
        } catch (conversionError) {
          err.textContent = conversionError.message;
          status.textContent = '';
        }
      }
      function convertDelimitedToJson() {
        try {
          const records = parseDelimitedRows(cEl.value);
          if (!records.length) throw new Error('Enter a delimited table with a header row.');
          const headers = records[0].map((header, index) => index === 0 ? header.replace(/^\uFEFF/, '') : header);
          if (headers.some(header => !header.trim())) throw new Error('Every column needs a non-empty header.');
          if (new Set(headers).size !== headers.length) throw new Error('Column headers must be unique.');
          const rows = records.slice(1).map((cells, rowIndex) => {
            if (cells.length !== headers.length) {
              throw new Error(`Row ${rowIndex + 2} has ${cells.length} fields; expected ${headers.length}.`);
            }
            const object = {};
            headers.forEach((header, index) => { object[header] = cells[index]; });
            return object;
          });
          jEl.value = JSON.stringify(rows, null, 2);
          err.textContent = '';
          status.textContent = `Parsed ${rows.length} rows and ${headers.length} columns from ${formatLabel()}.`;
        } catch (conversionError) {
          err.textContent = conversionError.message;
          status.textContent = '';
        }
      }
      document.getElementById('jc-to-csv').addEventListener('click', convertJsonToDelimited);
      document.getElementById('jc-to-json').addEventListener('click', convertDelimitedToJson);
      format.addEventListener('change', () => {
        updateLabels();
        status.textContent = cEl.value ? `Format changed to ${formatLabel()}; verify the table delimiter before parsing or downloading.` : '';
      });
      copyButton.addEventListener('click', () => copyText(cEl.value, 'Table copied'));
      downloadButton.addEventListener('click', () => {
        const extension = format.value;
        const blob = new Blob([cEl.value], { type: extension === 'csv' ? 'text/csv;charset=utf-8' : 'text/tab-separated-values;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `devbox-export.${extension}`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
      updateLabels();
      convertJsonToDelimited();
    }

    function renderCaseConverter(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:14px;">
          <div>${fieldLabel('Input Text')}<input id="cc-in" type="text" value="HTTPServer user_profile_id" placeholder="Paste a title, phrase, or identifier" class="ui-input"></div>
          <div id="cc-help" role="status" aria-live="polite" style="font-size:12px;opacity:.72;"></div>
          <div id="cc-out" class="grid-2"></div>
        </div>
      `;
      const inp = document.getElementById('cc-in');
      const out = document.getElementById('cc-out');
      const help = document.getElementById('cc-help');
      function render() {
        const words = inp.value.normalize('NFC')
          .replace(/(\p{Lu}+)(\p{Lu}\p{Ll})/gu, '$1 $2')
          .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, '$1 $2')
          .match(/[\p{L}\p{N}]+/gu) || [];
        const w = words.map(word => word.toLowerCase());
        help.textContent = words.length
          ? `${words.length} word${words.length === 1 ? '' : 's'} detected. Acronyms are split into individual words.`
          : 'Enter a phrase or identifier to see its naming formats.';
        const cases = [
          ['camelCase', w.map((x, i) => i ? x[0].toUpperCase() + x.slice(1) : x).join('')],
          ['PascalCase', w.map(x => x[0].toUpperCase() + x.slice(1)).join('')],
          ['snake_case', w.join('_')],
          ['kebab-case', w.join('-')],
          ['CONSTANT_CASE', w.join('_').toUpperCase()],
          ['Title Case', w.map(x => x[0].toUpperCase() + x.slice(1)).join(' ')]
        ];
        out.innerHTML = cases.map(([k, v], idx) => `
          <div style="padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div style="min-width:0;overflow-wrap:anywhere;"><div style="font-size:11px;opacity:0.6;">${k}</div><div id="cc-v-${idx}" style="font-family:monospace;font-size:13.5px;margin-top:3px;overflow-wrap:anywhere;">${escapeHtml(v) || '<span style="opacity:.5;">—</span>'}</div></div>
            <button onclick="copyText(document.getElementById('cc-v-${idx}').textContent, '${k} copied')" class="btn-sec" style="padding:4px 10px;font-size:12px;">Copy</button>
          </div>
        `).join('');
      }
      inp.addEventListener('input', render);
      render();
    }

    function renderEpochConverter(mount) {
      const now = Math.floor(Date.now() / 1000);
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:14px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <input id="ep-in" type="text" value="${now}" class="ui-input" style="max-width:260px;">
            <button id="ep-now" class="btn-sec">Now</button>
          </div>
          <div id="ep-out" class="grid-2"></div>
        </div>
      `;
      const inp = document.getElementById('ep-in');
      const out = document.getElementById('ep-out');
      function update() {
        const num = Number(inp.value.trim());
        if (!inp.value.trim() || Number.isNaN(num)) { out.innerHTML = `<div style="color:#ef4444;">Invalid number</div>`; return; }
        const ms = Math.abs(num) > 1e11 ? num : num * 1000;
        const d = new Date(ms);
        if (Number.isNaN(d.getTime())) { out.innerHTML = `<div style="color:#ef4444;">Out of range</div>`; return; }
        const items = [
          ['ISO 8601', d.toISOString()],
          ['UTC', d.toUTCString()],
          ['Local', d.toString()],
          ['Seconds / Milliseconds', `${Math.floor(ms / 1000)} / ${Math.floor(ms)}`]
        ];
        out.innerHTML = items.map(([k, v], i) => `
          <div style="padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div style="min-width:0;"><div style="font-size:11px;opacity:0.6;">${k}</div><div id="ep-r-${i}" style="font-family:monospace;font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(v)}</div></div>
            <button onclick="copyText(document.getElementById('ep-r-${i}').textContent, 'Copied')" class="btn-sec" style="padding:4px 10px;font-size:12px;">Copy</button>
          </div>
        `).join('');
      }
      inp.addEventListener('input', update);
      document.getElementById('ep-now').addEventListener('click', () => { inp.value = Math.floor(Date.now() / 1000); update(); });
      update();
    }

    function renderRomanNumeral(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-2">
            <div>${fieldLabel('Decimal (1 – 3999)')}<input id="rn-dec" type="number" min="1" max="3999" value="2026" class="ui-input"></div>
            <div>${fieldLabel('Roman Numeral')}<input id="rn-rom" type="text" class="ui-input"></div>
          </div>
          <div id="rn-err" style="font-size:12px;color:#ef4444;"></div>
        </div>
      `;
      const dec = document.getElementById('rn-dec');
      const rom = document.getElementById('rn-rom');
      const err = document.getElementById('rn-err');
      const map = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
      function toRoman(n) {
        if (!Number.isInteger(n) || n < 1 || n > 3999) throw new Error('Enter integer 1..3999');
        let res = '', rem = n;
        for (const [val, sym] of map) { while (rem >= val) { res += sym; rem -= val; } }
        return res;
      }
      function fromRoman(str) {
        const s = str.trim().toUpperCase();
        if (!s || !/^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(s)) throw new Error('Invalid Roman numeral');
        const vals = { I:1, V:5, X:10, L:50, C:100, D:500, M:1000 };
        let total = 0;
        for (let i = 0; i < s.length; i++) {
          const cur = vals[s[i]], nxt = vals[s[i + 1]] || 0;
          total += cur < nxt ? -cur : cur;
        }
        return total;
      }
      dec.addEventListener('input', () => {
        try { rom.value = toRoman(Number(dec.value)); err.textContent = ''; }
        catch (e) { err.textContent = e.message; }
      });
      rom.addEventListener('input', () => {
        try { dec.value = fromRoman(rom.value); err.textContent = ''; }
        catch (e) { err.textContent = e.message; }
      });
      rom.value = toRoman(2026);
    }

    function renderByteUnitConverter(mount) {
      const units = [
        { id: 'bit', label: 'bit (b)', factor: 1, group: 'bits' },
        { id: 'kbit', label: 'kilobit (kbit)', factor: 1e3, group: 'bits' },
        { id: 'Mbit', label: 'megabit (Mbit)', factor: 1e6, group: 'bits' },
        { id: 'Gbit', label: 'gigabit (Gbit)', factor: 1e9, group: 'bits' },
        { id: 'Tbit', label: 'terabit (Tbit)', factor: 1e12, group: 'bits' },
        { id: 'Kibit', label: 'kibibit (Kibit)', factor: 1024, group: 'bits' },
        { id: 'Mibit', label: 'mebibit (Mibit)', factor: 1024 ** 2, group: 'bits' },
        { id: 'Gibit', label: 'gibibit (Gibit)', factor: 1024 ** 3, group: 'bits' },
        { id: 'Tibit', label: 'tebibit (Tibit)', factor: 1024 ** 4, group: 'bits' },
        { id: 'B', label: 'byte (B)', factor: 8, group: 'bytes' },
        { id: 'kB', label: 'kilobyte (kB)', factor: 8e3, group: 'bytes' },
        { id: 'MB', label: 'megabyte (MB)', factor: 8e6, group: 'bytes' },
        { id: 'GB', label: 'gigabyte (GB)', factor: 8e9, group: 'bytes' },
        { id: 'TB', label: 'terabyte (TB)', factor: 8e12, group: 'bytes' },
        { id: 'KiB', label: 'kibibyte (KiB)', factor: 8 * 1024, group: 'bytes' },
        { id: 'MiB', label: 'mebibyte (MiB)', factor: 8 * 1024 ** 2, group: 'bytes' },
        { id: 'GiB', label: 'gibibyte (GiB)', factor: 8 * 1024 ** 3, group: 'bytes' },
        { id: 'TiB', label: 'tebibyte (TiB)', factor: 8 * 1024 ** 4, group: 'bytes' }
      ];
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:16px;">
          <div class="grid-4">
            <div>${fieldLabel('Amount')}<input id="bu-val" type="number" min="0" step="any" value="1" class="ui-input"></div>
            <div>${fieldLabel('Show Units')}<select id="bu-group" class="ui-select"><option value="all">Bits and bytes</option><option value="bytes">Bytes only</option><option value="bits">Bits only</option></select></div>
            <div>${fieldLabel('From')}<select id="bu-from" class="ui-select"></select></div>
            <div>${fieldLabel('To')}<select id="bu-to" class="ui-select"></select></div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="bu-swap" class="btn-sec" type="button">Swap units</button>
            <button id="bu-copy" class="btn-sec" type="button">Copy result</button>
          </div>
          <div id="bu-result" role="status" aria-live="polite" style="font-size:18px;font-weight:700;"></div>
          <div id="bu-error" role="alert" style="color:#ef4444;font-size:13px;"></div>
          <div><div style="font-size:12px;font-weight:700;opacity:0.7;margin-bottom:8px;">Equivalent values</div><div id="bu-out" class="grid-3"></div></div>
          <div style="font-size:12px;opacity:0.65;">GB to MB uses SI decimal units (1 GB = 1,000 MB). For the common 1024-based conversion, use GiB to MiB (1 GiB = 1,024 MiB). One byte equals exactly 8 bits.</div>
        </div>
      `;
      const amountInput = document.getElementById('bu-val');
      const groupSelect = document.getElementById('bu-group');
      const fromSelect = document.getElementById('bu-from');
      const toSelect = document.getElementById('bu-to');
      const result = document.getElementById('bu-result');
      const error = document.getElementById('bu-error');
      const output = document.getElementById('bu-out');
      const format = value => new Intl.NumberFormat(undefined, { maximumSignificantDigits: 12 }).format(value);

      function visibleUnits() {
        return groupSelect.value === 'all' ? units : units.filter(unit => unit.group === groupSelect.value);
      }

      function refreshUnitOptions() {
        const available = visibleUnits();
        const options = available.map(unit => `<option value="${unit.id}">${escapeHtml(unit.label)}</option>`).join('');
        const previousFrom = fromSelect.value;
        const previousTo = toSelect.value;
        fromSelect.innerHTML = options;
        toSelect.innerHTML = options;
        fromSelect.value = available.some(unit => unit.id === previousFrom)
          ? previousFrom
          : (groupSelect.value === 'bits' ? 'bit' : 'GiB');
        toSelect.value = available.some(unit => unit.id === previousTo)
          ? previousTo
          : (groupSelect.value === 'bits' ? 'kbit' : 'MiB');
      }

      function calculate() {
        const raw = amountInput.value.trim();
        const amount = Number(raw);
        const source = units.find(unit => unit.id === fromSelect.value);
        const target = units.find(unit => unit.id === toSelect.value);
        error.textContent = '';
        output.innerHTML = '';
        if (!raw || !Number.isFinite(amount) || amount < 0) {
          result.textContent = 'Enter a finite, non-negative amount.';
          error.textContent = 'Storage sizes cannot be negative.';
          return;
        }
        const bits = amount * source.factor;
        const converted = bits / target.factor;
        if (!Number.isFinite(bits) || !Number.isFinite(converted)) {
          result.textContent = 'The value is too large to convert.';
          error.textContent = 'Enter a smaller amount.';
          return;
        }
        result.textContent = `${format(amount)} ${source.id} = ${format(converted)} ${target.id}`;
        output.innerHTML = visibleUnits().map(unit => `
          <div style="padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);">
            <div style="font-size:11px;opacity:0.7;">${escapeHtml(unit.label)}</div>
            <div style="font-family:monospace;font-size:13px;margin-top:3px;">${format(bits / unit.factor)}</div>
          </div>
        `).join('');
      }

      groupSelect.addEventListener('change', () => { refreshUnitOptions(); calculate(); });
      amountInput.addEventListener('input', calculate);
      [fromSelect, toSelect].forEach(element => element.addEventListener('change', calculate));
      document.getElementById('bu-swap').addEventListener('click', () => {
        const previousFrom = fromSelect.value;
        fromSelect.value = toSelect.value;
        toSelect.value = previousFrom;
        calculate();
      });
      document.getElementById('bu-copy').addEventListener('click', () => copyText(result.textContent, 'Conversion copied'));
      refreshUnitOptions();
      calculate();
    }

    function renderScaledUnitConverter(mount, config) {
      const units = config.units;
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:16px;">
          <div class="grid-3">
            <div>${fieldLabel('Amount')}<input id="suc-amount" type="number" ${config.allowNegative ? '' : 'min="0"'} step="any" value="${config.initialAmount || 1}" class="ui-input"></div>
            <div>${fieldLabel('From')}<select id="suc-from" class="ui-select">${units.map(unit => `<option value="${unit.id}">${escapeHtml(unit.label)}</option>`).join('')}</select></div>
            <div>${fieldLabel('To')}<select id="suc-to" class="ui-select">${units.map(unit => `<option value="${unit.id}">${escapeHtml(unit.label)}</option>`).join('')}</select></div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="suc-swap" class="btn-sec" type="button">Swap units</button>
            <button id="suc-copy" class="btn-sec" type="button">Copy result</button>
          </div>
          <div id="suc-result" role="status" aria-live="polite" style="font-size:18px;font-weight:700;"></div>
          <div id="suc-error" role="alert" style="color:#ef4444;font-size:13px;"></div>
          <div><div style="font-size:12px;font-weight:700;opacity:0.7;margin-bottom:8px;">Equivalent values</div><div id="suc-out" class="grid-3"></div></div>
        </div>
      `;
      const amountInput = document.getElementById('suc-amount');
      const fromSelect = document.getElementById('suc-from');
      const toSelect = document.getElementById('suc-to');
      const result = document.getElementById('suc-result');
      const error = document.getElementById('suc-error');
      const output = document.getElementById('suc-out');
      const format = value => new Intl.NumberFormat(undefined, { maximumSignificantDigits: 12 }).format(value);
      fromSelect.value = config.initialFrom || units[0].id;
      toSelect.value = config.initialTo || units[1].id;

      function calculate() {
        const raw = amountInput.value.trim();
        const amount = Number(raw);
        const source = units.find(unit => unit.id === fromSelect.value);
        const target = units.find(unit => unit.id === toSelect.value);
        error.textContent = '';
        output.innerHTML = '';
        if (!raw || !Number.isFinite(amount) || (!config.allowNegative && amount < 0)) {
          result.textContent = 'Enter a valid amount.';
          error.textContent = config.allowNegative ? 'Enter a finite number.' : 'Enter a finite, non-negative amount.';
          return;
        }
        const baseValue = amount * source.factor;
        const converted = baseValue / target.factor;
        if (!Number.isFinite(baseValue) || !Number.isFinite(converted)) {
          result.textContent = 'The value is too large to convert.';
          error.textContent = 'Enter a smaller amount.';
          return;
        }
        result.textContent = `${format(amount)} ${source.id} = ${format(converted)} ${target.id}`;
        output.innerHTML = units.map(unit => `
          <div style="padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);">
            <div style="font-size:11px;opacity:0.7;">${escapeHtml(unit.label)}</div>
            <div style="font-family:monospace;font-size:13px;margin-top:3px;">${format(baseValue / unit.factor)}</div>
          </div>
        `).join('');
      }

      amountInput.addEventListener('input', calculate);
      [fromSelect, toSelect].forEach(element => element.addEventListener('change', calculate));
      document.getElementById('suc-swap').addEventListener('click', () => {
        const previousFrom = fromSelect.value;
        fromSelect.value = toSelect.value;
        toSelect.value = previousFrom;
        calculate();
      });
      document.getElementById('suc-copy').addEventListener('click', () => copyText(result.textContent, 'Conversion copied'));
      calculate();
    }

    function renderMassConverter(mount) {
      renderScaledUnitConverter(mount, {
        units: [
          { id: 'mg', label: 'Milligram (mg)', factor: 1e-6 },
          { id: 'g', label: 'Gram (g)', factor: 1e-3 },
          { id: 'kg', label: 'Kilogram (kg)', factor: 1 },
          { id: 't', label: 'Metric tonne (t)', factor: 1000 },
          { id: 'oz', label: 'Ounce (oz)', factor: 0.028349523125 },
          { id: 'lb', label: 'Pound (lb)', factor: 0.45359237 },
          { id: 'st', label: 'Stone (st)', factor: 6.35029318 },
          { id: 'short ton', label: 'US short ton', factor: 907.18474 }
        ],
        initialFrom: 'kg',
        initialTo: 'lb'
      });
    }

    function renderAreaConverter(mount) {
      renderScaledUnitConverter(mount, {
        units: [
          { id: 'mm²', label: 'Square millimeter (mm²)', factor: 1e-6 },
          { id: 'cm²', label: 'Square centimeter (cm²)', factor: 1e-4 },
          { id: 'm²', label: 'Square meter (m²)', factor: 1 },
          { id: 'ha', label: 'Hectare (ha)', factor: 10000 },
          { id: 'km²', label: 'Square kilometer (km²)', factor: 1e6 },
          { id: 'in²', label: 'Square inch (in²)', factor: 0.00064516 },
          { id: 'ft²', label: 'Square foot (ft²)', factor: 0.09290304 },
          { id: 'acre', label: 'Acre (ac)', factor: 4046.8564224 },
          { id: 'mi²', label: 'Square mile (mi²)', factor: 2589988.110336 }
        ],
        initialFrom: 'm²',
        initialTo: 'ft²'
      });
    }

    function renderVolumeConverter(mount) {
      renderScaledUnitConverter(mount, {
        units: [
          { id: 'mL', label: 'Milliliter (mL)', factor: 0.001 },
          { id: 'L', label: 'Liter (L)', factor: 1 },
          { id: 'm³', label: 'Cubic meter (m³)', factor: 1000 },
          { id: 'tsp US', label: 'US teaspoon', factor: 0.00492892159375 },
          { id: 'tbsp US', label: 'US tablespoon', factor: 0.01478676478125 },
          { id: 'fl oz US', label: 'US fluid ounce', factor: 0.0295735295625 },
          { id: 'cup US', label: 'US cup', factor: 0.2365882365 },
          { id: 'pt US', label: 'US pint', factor: 0.473176473 },
          { id: 'gal US', label: 'US gallon', factor: 3.785411784 },
          { id: 'gal UK', label: 'Imperial gallon', factor: 4.54609 }
        ],
        initialFrom: 'L',
        initialTo: 'gal US'
      });
    }

    function renderSpeedConverter(mount) {
      renderScaledUnitConverter(mount, {
        units: [
          { id: 'm/s', label: 'Meters per second (m/s)', factor: 1 },
          { id: 'km/h', label: 'Kilometers per hour (km/h)', factor: 1 / 3.6 },
          { id: 'mph', label: 'Miles per hour (mph)', factor: 0.44704 },
          { id: 'kn', label: 'Knot (kn)', factor: 0.5144444444444445 },
          { id: 'ft/s', label: 'Feet per second (ft/s)', factor: 0.3048 }
        ],
        initialFrom: 'km/h',
        initialTo: 'mph'
      });
    }

    function renderTimeUnitConverter(mount) {
      renderScaledUnitConverter(mount, {
        units: [
          { id: 'ns', label: 'Nanosecond (ns)', factor: 1e-9 },
          { id: 'µs', label: 'Microsecond (µs)', factor: 1e-6 },
          { id: 'ms', label: 'Millisecond (ms)', factor: 1e-3 },
          { id: 's', label: 'Second (s)', factor: 1 },
          { id: 'min', label: 'Minute (min)', factor: 60 },
          { id: 'h', label: 'Hour (h)', factor: 3600 },
          { id: 'd', label: 'Day (d)', factor: 86400 },
          { id: 'wk', label: 'Week (wk)', factor: 604800 }
        ],
        initialFrom: 'h',
        initialTo: 'min',
        allowNegative: true
      });
    }

    function renderPressureConverter(mount) {
      renderScaledUnitConverter(mount, {
        units: [
          { id: 'Pa', label: 'Pascal (Pa)', factor: 1 },
          { id: 'kPa', label: 'Kilopascal (kPa)', factor: 1000 },
          { id: 'MPa', label: 'Megapascal (MPa)', factor: 1e6 },
          { id: 'bar', label: 'Bar', factor: 100000 },
          { id: 'mbar', label: 'Millibar (mbar)', factor: 100 },
          { id: 'atm', label: 'Standard atmosphere (atm)', factor: 101325 },
          { id: 'torr', label: 'Torr (mmHg)', factor: 101325 / 760 },
          { id: 'psi', label: 'Pound per square inch (psi)', factor: 6894.757293168 }
        ],
        initialFrom: 'bar',
        initialTo: 'psi'
      });
    }

    function renderUrlEncoder(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:10px;">
          <div class="grid-2">
            <div>${fieldLabel('Decoded')}<textarea id="ue-d" rows="6" class="ui-textarea">https://example.com/?q=hello world&a=1+2</textarea></div>
            <div>${fieldLabel('Encoded')}<textarea id="ue-e" rows="6" class="ui-textarea"></textarea></div>
          </div>
          <div id="ue-err" style="font-size:12px;color:#ef4444;"></div>
        </div>
      `;
      const d = document.getElementById('ue-d'), e = document.getElementById('ue-e'), err = document.getElementById('ue-err');
      d.addEventListener('input', () => { err.textContent = ''; e.value = encodeURIComponent(d.value); });
      e.addEventListener('input', () => { try { d.value = decodeURIComponent(e.value); err.textContent = ''; } catch { err.textContent = 'Invalid encoding'; } });
      e.value = encodeURIComponent(d.value);
    }

    function renderHtmlEntities(mount) {
      mount.innerHTML = `
        <div class="tool-panel">
          <div class="grid-2">
            <div>${fieldLabel('Raw Text / HTML')}<textarea id="he-r" rows="6" class="ui-textarea"><span class="tag">A & B "quoted"</span></textarea></div>
            <div>${fieldLabel('Escaped Entities')}<textarea id="he-e" rows="6" class="ui-textarea"></textarea></div>
          </div>
        </div>
      `;
      const r = document.getElementById('he-r'), e = document.getElementById('he-e');
      const esc = s => s.replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
      const unesc = s => { const d = document.createElement('div'); d.innerHTML = s; return d.textContent || ''; };
      r.addEventListener('input', () => { e.value = esc(r.value); });
      e.addEventListener('input', () => { r.value = unesc(e.value); });
      e.value = esc(r.value);
    }

    function renderUrlParser(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:14px;">
          <div>${fieldLabel('URL')}<input id="up-in" type="text" value="https://app.example.com:8443/items/42?filter=active&page=2#top" class="ui-input"></div>
          <div id="up-out" style="display:flex;flex-direction:column;gap:8px;"></div>
        </div>
      `;
      const inp = document.getElementById('up-in'), out = document.getElementById('up-out');
      function parse() {
        try {
          const u = new URL(inp.value.trim());
          const q = Array.from(u.searchParams.entries()).map(([k, v]) => `${k}=${v}`).join(', ') || '(none)';
          const rows = [['Protocol', u.protocol], ['Host', u.host], ['Hostname', u.hostname], ['Port', u.port || '(default)'], ['Pathname', u.pathname], ['Query Params', q], ['Hash', u.hash || '(none)']];
          out.innerHTML = rows.map(([k, v]) => `<div style="padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);display:flex;gap:12px;flex-wrap:wrap;"><strong style="width:130px;opacity:0.65;">${k}</strong><span style="font-family:monospace;word-break:break-all;">${escapeHtml(v)}</span></div>`).join('');
        } catch {
          out.innerHTML = `<div style="color:#ef4444;">Enter a valid URL with protocol (e.g. https://...)</div>`;
        }
      }
      inp.addEventListener('input', parse);
      parse();
    }

    function renderBasicAuth(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:14px;">
          <div class="grid-2">
            <div>${fieldLabel('Username')}<input id="ba-u" type="text" value="admin" class="ui-input"></div>
            <div>${fieldLabel('Password')}<input id="ba-p" type="text" value="s3cr3t" class="ui-input"></div>
          </div>
          <div>
            ${fieldLabel('Authorization Header')}
            <div style="display:flex;gap:8px;">
              <input id="ba-out" type="text" readonly class="ui-input">
              <button onclick="copyText(document.getElementById('ba-out').value, 'Header copied')" class="btn-sec">Copy</button>
            </div>
          </div>
        </div>
      `;
      function gen() {
        const token = bytesToBase64(utf8ToBytes(`${document.getElementById('ba-u').value}:${document.getElementById('ba-p').value}`));
        document.getElementById('ba-out').value = `Authorization: Basic ${token}`;
      }
      ['ba-u', 'ba-p'].forEach(id => document.getElementById(id).addEventListener('input', gen));
      gen();
    }

    function renderDeviceInfo(mount) {
      const rows = [
        ['User Agent', navigator.userAgent],
        ['Language', navigator.language],
        ['Platform', navigator.platform || 'N/A'],
        ['Viewport', `${window.innerWidth} × ${window.innerHeight}`],
        ['Screen', `${screen.width} × ${screen.height} (@${window.devicePixelRatio || 1}x)`],
        ['Timezone', Intl.DateTimeFormat().resolvedOptions().timeZone || 'N/A']
      ];
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:8px;">
          ${rows.map(([k, v]) => `<div style="padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);display:flex;gap:12px;flex-wrap:wrap;"><strong style="width:120px;opacity:0.65;">${k}</strong><span style="font-family:monospace;word-break:break-all;">${escapeHtml(v)}</span></div>`).join('')}
        </div>
      `;
    }

    function renderJsonBeautifier(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button id="jb-f" class="btn-pri">Format</button>
            <button id="jb-m" class="btn-sec">Minify</button>
            <select id="jb-sp" class="ui-select" style="width:120px;"><option value="2" selected>2 spaces</option><option value="4">4 spaces</option></select>
            <button onclick="copyText(document.getElementById('jb-out').value, 'JSON copied')" class="btn-sec">Copy</button>
          </div>
          <div id="jb-st" style="font-size:12.5px;"></div>
          <div class="grid-2">
            <div>${fieldLabel('Input')}<textarea id="jb-in" rows="11" class="ui-textarea">{"ok":true,"items":[1,2,3],"nested":{"a":"b"}}</textarea></div>
            <div>${fieldLabel('Output')}<textarea id="jb-out" rows="11" readonly class="ui-textarea"></textarea></div>
          </div>
        </div>
      `;
      const inp = document.getElementById('jb-in'), out = document.getElementById('jb-out'), st = document.getElementById('jb-st'), sp = document.getElementById('jb-sp');
      function run(min = false) {
        try {
          const obj = JSON.parse(inp.value);
          out.value = min ? JSON.stringify(obj) : JSON.stringify(obj, null, Number(sp.value));
          st.innerHTML = `<span style="color:#10b981;">✓ Valid JSON</span>`;
        } catch (e) {
          st.innerHTML = `<span style="color:#ef4444;">✕ ${escapeHtml(e.message)}</span>`;
        }
      }
      document.getElementById('jb-f').addEventListener('click', () => run(false));
      document.getElementById('jb-m').addEventListener('click', () => run(true));
      sp.addEventListener('change', () => run(false));
      inp.addEventListener('input', () => run(false));
      run(false);
    }

    function renderSqlFormatter(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;">
            <button id="sf-btn" class="btn-pri">Format</button>
            <button onclick="copyText(document.getElementById('sf-out').value, 'SQL copied')" class="btn-sec">Copy</button>
          </div>
          <div class="grid-2">
            <div>${fieldLabel('Raw SQL')}<textarea id="sf-in" rows="10" class="ui-textarea">select id, email from users where active = 1 and role = 'admin' order by id desc limit 10;</textarea></div>
            <div>${fieldLabel('Formatted SQL')}<textarea id="sf-out" rows="10" readonly class="ui-textarea"></textarea></div>
          </div>
        </div>
      `;
      const inp = document.getElementById('sf-in'), out = document.getElementById('sf-out');
      function fmt() {
        let s = inp.value.replace(/\s+/g, ' ').trim();
        ['SELECT', 'FROM', 'WHERE', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT', 'OFFSET'].forEach(kw => {
          s = s.replace(new RegExp(`\\b${kw.replace(/\s+/g, '\\s+')}\\b`, 'gi'), `\n${kw}`);
        });
        s = s.replace(/\s+(AND|OR)\b/gi, (_, op) => `\n  ${op.toUpperCase()}`);
        out.value = s.trim();
      }
      document.getElementById('sf-btn').addEventListener('click', fmt);
      inp.addEventListener('input', fmt);
      fmt();
    }

    function renderXmlFormatter(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-2">
            <div>${fieldLabel('Markup type')}<select id="xf-type" class="ui-select"><option value="xml">XML</option><option value="html">HTML fragment</option></select></div>
            <div style="display:flex;gap:8px;align-items:end;flex-wrap:wrap;">
              <button id="xf-btn" type="button" class="btn-pri">Format</button>
              <button id="xf-min" type="button" class="btn-sec">Minify HTML</button>
              <button id="xf-copy" type="button" class="btn-sec">Copy output</button>
            </div>
          </div>
          <div id="xf-help" style="font-size:12px;opacity:.68;">XML formatting validates well-formedness before producing output. Minification is available for HTML fragments.</div>
          <div id="xf-error" role="alert" style="color:#ef4444;font-size:13px;"></div>
          <div id="xf-status" role="status" aria-live="polite" style="font-size:12px;opacity:.72;"></div>
          <div class="grid-2">
            <div>${fieldLabel('Input markup')}<textarea id="xf-in" rows="10" class="ui-textarea"><root><item id="1"><name>Alpha</name></item><item id="2"><name>Beta</name></item></root></textarea></div>
            <div><div id="xf-out-label">${fieldLabel('Formatted XML')}</div><textarea id="xf-out" rows="10" readonly class="ui-textarea"></textarea></div>
          </div>
        </div>
      `;
      const input = document.getElementById('xf-in');
      const output = document.getElementById('xf-out');
      const type = document.getElementById('xf-type');
      const error = document.getElementById('xf-error');
      const status = document.getElementById('xf-status');
      const outputLabel = document.getElementById('xf-out-label');
      const minifyButton = document.getElementById('xf-min');
      const serializer = new XMLSerializer();
      const blockTags = new Set(['address','article','aside','blockquote','body','dd','div','dl','dt','fieldset','figcaption','figure','footer','form','h1','h2','h3','h4','h5','h6','head','header','html','li','main','nav','ol','p','section','table','tbody','td','tfoot','th','thead','tr','ul']);
      const voidTags = new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
      let currentAction = 'format';

      function markupForNode(node, isHtml, depth = 0) {
        const indent = '  '.repeat(depth);
        if (node.nodeType === Node.TEXT_NODE) {
          const value = node.nodeValue || '';
          return value.trim() ? [`${indent}${escapeHtml(value)}`] : [];
        }
        if (node.nodeType === Node.COMMENT_NODE) return [`${indent}<!--${node.data}-->`];
        if (node.nodeType === Node.DOCUMENT_TYPE_NODE || node.nodeType === Node.PROCESSING_INSTRUCTION_NODE) {
          return [`${indent}${serializer.serializeToString(node)}`];
        }
        if (node.nodeType === Node.DOCUMENT_NODE || node.nodeType === Node.DOCUMENT_FRAGMENT_NODE) {
          return Array.from(node.childNodes).flatMap(child => markupForNode(child, isHtml, depth));
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return [];

        const tagName = isHtml ? node.tagName.toLowerCase() : node.tagName;
        const children = Array.from(node.childNodes);
        const meaningfulChildren = children.filter(child => child.nodeType !== Node.TEXT_NODE || child.nodeValue.trim());
        const hasText = meaningfulChildren.some(child => child.nodeType === Node.TEXT_NODE);
        const structuralChildren = meaningfulChildren.every(child =>
          child.nodeType === Node.ELEMENT_NODE || child.nodeType === Node.COMMENT_NODE
        );
        if (!meaningfulChildren.length || hasText || !structuralChildren ||
            (isHtml && meaningfulChildren.some(child => !blockTags.has(child.tagName?.toLowerCase())))) {
          const serialized = isHtml ? node.outerHTML : serializer.serializeToString(node);
          return [`${indent}${serialized}`];
        }
        if (isHtml && voidTags.has(tagName)) return [`${indent}${node.outerHTML}`];

        let opening;
        let closing;
        if (isHtml) {
          const serialized = node.cloneNode(false).outerHTML;
          opening = serialized.slice(0, serialized.indexOf('>') + 1);
          closing = `</${tagName}>`;
        } else {
          opening = serializer.serializeToString(node.cloneNode(false)).replace(/\/>$/, '>');
          closing = `</${tagName}>`;
        }
        return [
          `${indent}${opening}`,
          ...meaningfulChildren.flatMap(child => markupForNode(child, isHtml, depth + 1)),
          `${indent}${closing}`
        ];
      }

      function formatMarkup() {
        error.textContent = '';
        output.value = '';
        try {
          let root;
          const isHtml = type.value === 'html';
          if (isHtml) {
            const template = document.createElement('template');
            template.innerHTML = input.value;
            root = template.content;
          } else {
            const parsed = new DOMParser().parseFromString(input.value, 'application/xml');
            const parserError = parsed.querySelector('parsererror');
            if (parserError) throw new Error(parserError.textContent.trim().split('\n')[0] || 'XML is not well-formed.');
            root = parsed;
          }
          output.value = markupForNode(root, isHtml).join('\n');
          outputLabel.innerHTML = fieldLabel(`Formatted ${isHtml ? 'HTML' : 'XML'}`);
          status.textContent = `${input.value.length.toLocaleString()} input characters · ${output.value.length.toLocaleString()} output characters`;
        } catch (formatError) {
          error.textContent = formatError.message;
          status.textContent = '';
        }
      }

      function minifyHtml() {
        error.textContent = '';
        output.value = '';
        try {
          const template = document.createElement('template');
          template.innerHTML = input.value;
          function clean(node) {
            for (const child of Array.from(node.childNodes)) {
              if (child.nodeType === Node.COMMENT_NODE) {
                child.remove();
                continue;
              }
              if (child.nodeType === Node.TEXT_NODE && !child.nodeValue.trim()) {
                const parentTag = node.tagName?.toLowerCase();
                const previous = child.previousElementSibling;
                const next = child.nextElementSibling;
                const safeParent = (node.nodeType === Node.DOCUMENT_FRAGMENT_NODE || blockTags.has(parentTag)) &&
                  !['pre','script','style','textarea'].includes(parentTag);
                const safeNeighbors = (!previous || blockTags.has(previous.tagName.toLowerCase())) &&
                  (!next || blockTags.has(next.tagName.toLowerCase()));
                if (safeParent && safeNeighbors) child.remove();
                continue;
              }
              if (child.nodeType === Node.ELEMENT_NODE && !['pre','script','style','textarea'].includes(child.tagName.toLowerCase())) clean(child);
            }
          }
          clean(template.content);
          output.value = template.innerHTML.trim();
          outputLabel.innerHTML = fieldLabel('Minified HTML');
          status.textContent = `${input.value.length.toLocaleString()} input characters · ${output.value.length.toLocaleString()} output characters`;
        } catch (minifyError) {
          error.textContent = minifyError.message;
          status.textContent = '';
        }
      }

      type.addEventListener('change', () => {
        currentAction = 'format';
        minifyButton.disabled = type.value !== 'html';
        outputLabel.innerHTML = fieldLabel(type.value === 'html' ? 'Formatted HTML' : 'Formatted XML');
        formatMarkup();
      });
      minifyButton.disabled = type.value !== 'html';
      document.getElementById('xf-btn').addEventListener('click', () => {
        currentAction = 'format';
        formatMarkup();
      });
      minifyButton.addEventListener('click', () => {
        currentAction = 'minify';
        minifyHtml();
      });
      document.getElementById('xf-copy').addEventListener('click', () => copyText(output.value, 'Markup copied'));
      input.addEventListener('input', () => currentAction === 'minify' ? minifyHtml() : formatMarkup());
      formatMarkup();
    }

    function renderRegexTester(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-2">
            <div>${fieldLabel('Pattern')}<input id="rx-p" type="text" value="(\\w+)@(\\w+\\.\\w+)" class="ui-input"></div>
            <div>${fieldLabel('Flags')}<input id="rx-f" type="text" value="g" class="ui-input"></div>
          </div>
          <div>${fieldLabel('Test Text')}<textarea id="rx-t" rows="4" class="ui-textarea">Emails: dev@site.io, support@example.com</textarea></div>
          <div id="rx-cnt" style="font-size:12.5px;color:#10b981;"></div>
          <div>${fieldLabel('Matches JSON')}<pre id="rx-out" class="ui-textarea" style="min-height:110px;overflow:auto;"></pre></div>
        </div>
      `;
      function run() {
        try {
          const re = new RegExp(document.getElementById('rx-p').value, document.getElementById('rx-f').value);
          const txt = document.getElementById('rx-t').value;
          const matches = [];
          if (re.global) {
            let m, guard = 0;
            while ((m = re.exec(txt)) !== null && guard++ < 400) {
              matches.push({ match: m[0], index: m.index, groups: m.slice(1) });
              if (!m[0].length) re.lastIndex++;
            }
          } else {
            const m = re.exec(txt);
            if (m) matches.push({ match: m[0], index: m.index, groups: m.slice(1) });
          }
          document.getElementById('rx-cnt').textContent = `${matches.length} match(es)`;
          document.getElementById('rx-out').textContent = JSON.stringify(matches, null, 2);
        } catch (e) {
          document.getElementById('rx-cnt').innerHTML = `<span style="color:#ef4444;">${escapeHtml(e.message)}</span>`;
        }
      }
      ['rx-p', 'rx-f', 'rx-t'].forEach(id => document.getElementById(id).addEventListener('input', run));
      run();
    }

    function renderDiffChecker(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div>${fieldLabel('Comparison mode')}<select id="df-mode" class="ui-select"><option value="exact">Exact (line endings normalized)</option><option value="ignore-whitespace">Ignore whitespace within lines</option></select></div>
          <div class="grid-2">
            <div>${fieldLabel('Original')}<textarea id="df-a" rows="6" class="ui-textarea">one\ntwo\nthree</textarea></div>
            <div>${fieldLabel('Changed')}<textarea id="df-b" rows="6" class="ui-textarea">one\ntwo modified\nthree\nfour</textarea></div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div id="df-summary" role="status" aria-live="polite" style="font-size:12px;opacity:.78;"></div>
            <button id="df-copy" type="button" class="btn-sec">Copy diff</button>
          </div>
          <div>${fieldLabel('Line-by-line diff')}<div id="df-out" class="ui-textarea" style="min-height:120px;padding:10px;font-family:ui-monospace,monospace;font-size:12.5px;line-height:1.6;overflow:auto;"></div></div>
          <div id="df-error" role="alert" style="color:#ef4444;font-size:13px;"></div>
        </div>
      `;
      const originalInput = document.getElementById('df-a');
      const changedInput = document.getElementById('df-b');
      const output = document.getElementById('df-out');
      const summary = document.getElementById('df-summary');
      const error = document.getElementById('df-error');
      let copyValue = '';

      function run() {
        const a = originalInput.value ? originalInput.value.split(/\r\n|\r|\n/) : [];
        const b = changedInput.value ? changedInput.value.split(/\r\n|\r|\n/) : [];
        const mode = document.getElementById('df-mode').value;
        const compare = line => mode === 'ignore-whitespace' ? line.replace(/\s+/g, '') : line;
        const columns = b.length + 1;
        if ((a.length + 1) * columns > 2000000) {
          error.textContent = 'This comparison is too large for the in-browser line diff. Split the input into smaller sections and try again.';
          output.innerHTML = '';
          summary.textContent = '';
          copyValue = '';
          return;
        }
        error.textContent = '';
        const lcs = new Uint32Array((a.length + 1) * columns);
        for (let i = a.length - 1; i >= 0; i--) {
          for (let j = b.length - 1; j >= 0; j--) {
            const index = i * columns + j;
            lcs[index] = compare(a[i]) === compare(b[j])
              ? lcs[(i + 1) * columns + j + 1] + 1
              : Math.max(lcs[(i + 1) * columns + j], lcs[i * columns + j + 1]);
          }
        }
        const rows = [];
        let i = 0;
        let j = 0;
        let additions = 0;
        let removals = 0;
        let changedWhitespace = 0;
        while (i < a.length || j < b.length) {
          if (i < a.length && j < b.length && compare(a[i]) === compare(b[j])) {
            if (a[i] === b[j]) {
              rows.push({ kind: 'same', left: i + 1, right: j + 1, text: a[i] });
            } else {
              rows.push({ kind: 'normalized', left: i + 1, right: j + 1, text: `${a[i]}  ⇢  ${b[j]}` });
              changedWhitespace++;
            }
            i++;
            j++;
          } else if (j < b.length && (i === a.length || lcs[i * columns + j + 1] >= lcs[(i + 1) * columns + j])) {
            rows.push({ kind: 'added', left: '', right: j + 1, text: b[j++] });
            additions++;
          } else {
            rows.push({ kind: 'removed', left: i + 1, right: '', text: a[i++] });
            removals++;
          }
        }
        const modeLabel = mode === 'ignore-whitespace' ? 'Whitespace-insensitive comparison' : 'Exact comparison';
        summary.textContent = `${modeLabel} · ${additions} added · ${removals} removed · ${changedWhitespace} whitespace-only changes`;
        copyValue = rows.map(row => `${row.kind === 'added' ? '+' : row.kind === 'removed' ? '-' : row.kind === 'normalized' ? '~' : ' '} ${row.text}`).join('\n');
        output.innerHTML = rows.length
          ? rows.map(row => {
            const colors = {
              same: 'color:inherit;opacity:.65;',
              added: 'color:#34d399;background:rgba(16,185,129,.08);',
              removed: 'color:#f87171;background:rgba(239,68,68,.08);',
              normalized: 'color:#fbbf24;background:rgba(245,158,11,.08);'
            };
            const marker = row.kind === 'added' ? '+' : row.kind === 'removed' ? '−' : row.kind === 'normalized' ? '≈' : ' ';
            return `<div style="display:grid;grid-template-columns:42px 42px 18px minmax(0,1fr);gap:8px;padding:3px 4px;${colors[row.kind]}">
              <span style="text-align:right;opacity:.5;">${row.left}</span><span style="text-align:right;opacity:.5;">${row.right}</span>
              <strong>${marker}</strong><span style="white-space:pre-wrap;overflow-wrap:anywhere;">${escapeHtml(row.text) || '&nbsp;'}</span>
            </div>`;
          }).join('')
          : '<div style="opacity:.65;">No differences.</div>';
      }
      [originalInput, changedInput].forEach(input => input.addEventListener('input', run));
      document.getElementById('df-mode').addEventListener('change', run);
      document.getElementById('df-copy').addEventListener('click', () => copyText(copyValue, 'Diff copied'));
      run();
    }

    const CRON_FIELDS = [
      { label: 'Minute', min: 0, max: 59 },
      { label: 'Hour', min: 0, max: 23 },
      { label: 'Day of month', min: 1, max: 31 },
      { label: 'Month', min: 1, max: 12, names: { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 } },
      { label: 'Day of week', min: 0, max: 7, names: { SUN: 0, MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6 } }
    ];

    function parseCronExpression(expression) {
      const source = expression.trim();
      const aliases = {
        '@yearly': '0 0 1 1 *',
        '@annually': '0 0 1 1 *',
        '@monthly': '0 0 1 * *',
        '@weekly': '0 0 * * 0',
        '@daily': '0 0 * * *',
        '@midnight': '0 0 * * *',
        '@hourly': '0 * * * *'
      };
      if (source.toLowerCase() === '@reboot') return { source, fields: null, allowed: null, reboot: true };
      const expanded = aliases[source.toLowerCase()] || source;
      const fields = expanded.split(/\s+/);
      if (fields.length !== 5 || fields.some(field => !field)) {
        throw new Error('Use five fields: minute hour day-of-month month day-of-week. Common aliases such as @daily are also supported.');
      }
      const allowed = fields.map((field, index) => {
        const definition = CRON_FIELDS[index];
        const values = new Set();
        const parseValue = raw => {
          const named = definition.names?.[raw.toUpperCase()];
          if (named !== undefined) return named;
          if (!/^\d+$/.test(raw)) throw new Error(`Invalid ${definition.label.toLowerCase()} value: ${raw || '(empty)'}.`);
          const value = Number(raw);
          if (value < definition.min || value > definition.max) {
            throw new Error(`${definition.label} values must be between ${definition.min} and ${definition.max}.`);
          }
          return value;
        };
        for (const segment of field.split(',')) {
          if (!segment) throw new Error(`Empty value in ${definition.label.toLowerCase()} list.`);
          const stepParts = segment.split('/');
          if (stepParts.length > 2) throw new Error(`Invalid step in ${definition.label.toLowerCase()}.`);
          const step = stepParts.length === 2 ? Number(stepParts[1]) : 1;
          if (!Number.isInteger(step) || step < 1) throw new Error(`Step for ${definition.label.toLowerCase()} must be a positive integer.`);
          const rangePart = stepParts[0];
          let start, end;
          if (rangePart === '*') {
            start = definition.min;
            end = definition.max;
          } else if (rangePart.includes('-')) {
            const range = rangePart.split('-');
            if (range.length !== 2) throw new Error(`Invalid range in ${definition.label.toLowerCase()}.`);
            [start, end] = range.map(parseValue);
          } else {
            start = parseValue(rangePart);
            end = stepParts.length === 2 ? definition.max : start;
          }
          if (start > end) throw new Error(`The ${definition.label.toLowerCase()} range must ascend.`);
          for (let value = start; value <= end; value += step) {
            values.add(index === 4 && value === 7 ? 0 : value);
          }
        }
        return values;
      });
      return { source, fields, allowed, reboot: false };
    }

    function cronMatches(parsed, date) {
      if (parsed.reboot) return false;
      const parts = [date.getMinutes(), date.getHours(), date.getDate(), date.getMonth() + 1, date.getDay()];
      const regularFieldsMatch = [0, 1, 3].every(index => parsed.allowed[index].has(parts[index]));
      const dayOfMonthMatches = parsed.allowed[2].has(parts[2]);
      const dayOfWeekMatches = parsed.allowed[4].has(parts[4]);
      const dayOfMonthIsWildcard = parsed.fields[2].startsWith('*');
      const dayOfWeekIsWildcard = parsed.fields[4].startsWith('*');
      const calendarMatches = dayOfMonthIsWildcard || dayOfWeekIsWildcard
        ? dayOfMonthMatches && dayOfWeekMatches
        : dayOfMonthMatches || dayOfWeekMatches;
      return regularFieldsMatch && calendarMatches;
    }

    function nextCronRuns(parsed, count = 5, from = new Date()) {
      if (parsed.reboot) return [];
      const cursor = new Date(from);
      cursor.setSeconds(0, 0);
      cursor.setMinutes(cursor.getMinutes() + 1);
      const limit = cursor.getTime() + 366 * 86400000;
      const runs = [];
      while (cursor.getTime() <= limit && runs.length < count) {
        if (cronMatches(parsed, cursor)) runs.push(new Date(cursor));
        cursor.setMinutes(cursor.getMinutes() + 1);
      }
      return runs;
    }

    function describeCron(parsed) {
      if (parsed.reboot) return 'Runs once when the cron daemon starts.';
      const aliases = {
        '@yearly': 'Runs at midnight on January 1 each year.',
        '@annually': 'Runs at midnight on January 1 each year.',
        '@monthly': 'Runs at midnight on the first day of each month.',
        '@weekly': 'Runs at midnight every Sunday.',
        '@daily': 'Runs at midnight every day.',
        '@midnight': 'Runs at midnight every day.',
        '@hourly': 'Runs at the start of every hour.'
      };
      if (aliases[parsed.source.toLowerCase()]) return aliases[parsed.source.toLowerCase()];
      const [minute, hour, day, month, weekday] = parsed.fields;
      if (minute === '*' && hour === '*' && day === '*' && month === '*' && weekday === '*') return 'Runs every minute.';
      const everyMinutes = minute.match(/^\*\/(\d+)$/);
      if (everyMinutes && hour === '*' && day === '*' && month === '*' && weekday === '*') {
        return `Runs every ${everyMinutes[1]} minute${everyMinutes[1] === '1' ? '' : 's'}.`;
      }
      if (minute === '0' && hour === '*' && day === '*' && month === '*' && weekday === '*') return 'Runs at the start of every hour.';
      if (/^\d+$/.test(minute) && /^\d+$/.test(hour) && day === '*' && month === '*' && weekday === '*') {
        return `Runs daily at ${hour.padStart(2, '0')}:${minute.padStart(2, '0')}.`;
      }
      if (/^\d+$/.test(minute) && /^\d+$/.test(hour) && day === '*' && month === '*' && /^(?:1-5|MON-FRI)$/i.test(weekday)) {
        return `Runs weekdays at ${hour.padStart(2, '0')}:${minute.padStart(2, '0')}.`;
      }
      if (/^\d+$/.test(minute) && /^\d+$/.test(hour) && day === '*' && month === '*' && parsed.allowed[4].size === 1) {
        const weekdays = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
        const dayName = weekdays[parsed.allowed[4].values().next().value];
        return `Runs every ${dayName} at ${hour.padStart(2, '0')}:${minute.padStart(2, '0')}.`;
      }
      if (/^\d+$/.test(minute) && /^\d+$/.test(hour) && /^\d+$/.test(day) && month === '*' && weekday === '*') {
        return `Runs at ${hour.padStart(2, '0')}:${minute.padStart(2, '0')} on day ${day} of every month.`;
      }
      return `Runs when minute ${minute}, hour ${hour}, day ${day}, month ${month}, and weekday ${weekday} match.`;
    }

    function renderCrontabGenerator(mount) {
      const presets = [
        ['Every minute', '* * * * *'],
        ['Every 5 minutes', '*/5 * * * *'],
        ['Every 15 minutes', '*/15 * * * *'],
        ['Hourly', '0 * * * *'],
        ['Daily at midnight', '0 0 * * *'],
        ['Daily at 09:00', '0 9 * * *'],
        ['Weekdays at 09:00', '0 9 * * 1-5'],
        ['Weekly on Sunday', '0 0 * * SUN'],
        ['Monthly on the 1st', '0 0 1 * *']
      ];
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:14px;">
          <div>
            ${fieldLabel('Start from a preset')}
            <div style="display:flex;gap:8px;flex-wrap:wrap;">${presets.map(([label, expression]) =>
              `<button type="button" data-cron="${escapeHtml(expression)}" class="btn-sec cr-preset">${escapeHtml(label)}</button>`).join('')}</div>
          </div>
          <div>
            ${fieldLabel('Cron Expression')}
            <div style="display:flex;gap:8px;">
              <input id="cr-in" type="text" value="*/5 * * * *" spellcheck="false" class="ui-input" aria-describedby="cr-help">
              <button id="cr-copy-expression" type="button" class="btn-sec">Copy Expression</button>
            </div>
            <div id="cr-help" style="font-size:12px;opacity:.72;margin-top:5px;">Supports lists, ranges, steps, month/day names, and standard @ aliases.</div>
          </div>
          <div class="grid-3">
            ${CRON_FIELDS.map((field, index) => `<div>${fieldLabel(`${field.label} (${field.min}–${field.max})`)}<input id="cr-field-${index}" type="text" class="ui-input" spellcheck="false"></div>`).join('')}
          </div>
          <div>
            ${fieldLabel('Command to run (optional)')}
            <input id="cr-command" type="text" value="/usr/local/bin/backup.sh >> /var/log/backup.log 2>&1" class="ui-input">
          </div>
          <div id="cr-desc" role="status" aria-live="polite" style="padding:12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);"></div>
          <div>
            ${fieldLabel('Next scheduled times (browser local time)')}
            <ol id="cr-next" style="margin:0;padding:0 0 0 24px;font-family:monospace;font-size:13px;line-height:1.8;"></ol>
          </div>
          <div>
            ${fieldLabel('Crontab entry')}
            <div style="display:flex;gap:8px;">
              <textarea id="cr-entry" rows="2" readonly class="ui-textarea"></textarea>
              <button id="cr-copy-entry" type="button" class="btn-sec">Copy Entry</button>
            </div>
          </div>
        </div>
      `;
      const expressionInput = document.getElementById('cr-in');
      const commandInput = document.getElementById('cr-command');
      const fields = CRON_FIELDS.map((_, index) => document.getElementById(`cr-field-${index}`));
      const status = document.getElementById('cr-desc');
      const next = document.getElementById('cr-next');
      const entry = document.getElementById('cr-entry');

      function updateEntry() {
        const command = commandInput.value.trim();
        entry.value = command ? `${expressionInput.value.trim()} ${command}` : expressionInput.value.trim();
      }
      function run() {
        try {
          const parsed = parseCronExpression(expressionInput.value);
          status.style.color = '';
          status.innerHTML = `<strong>${escapeHtml(describeCron(parsed))}</strong><div style="font-size:12px;opacity:.72;margin-top:4px;">Minute ${escapeHtml(parsed.fields?.[0] || '—')} · Hour ${escapeHtml(parsed.fields?.[1] || '—')} · Day ${escapeHtml(parsed.fields?.[2] || '—')} · Month ${escapeHtml(parsed.fields?.[3] || '—')} · Weekday ${escapeHtml(parsed.fields?.[4] || '—')}</div>`;
          next.replaceChildren();
          const runs = nextCronRuns(parsed);
          for (const date of runs) {
            const item = document.createElement('li');
            item.textContent = date.toLocaleString();
            next.appendChild(item);
          }
          if (!runs.length) next.textContent = parsed.reboot ? 'No time-based preview for @reboot.' : 'No run found in the next 366 days.';
          updateEntry();
        } catch (error) {
          status.style.color = '#ef4444';
          status.textContent = error.message;
          next.replaceChildren();
          entry.value = '';
        }
      }
      function syncFieldsFromExpression() {
        try {
          const parsed = parseCronExpression(expressionInput.value);
          fields.forEach((field, index) => { field.value = parsed.fields?.[index] || ''; });
        } catch {
          return;
        }
      }
      expressionInput.addEventListener('input', () => { syncFieldsFromExpression(); run(); });
      fields.forEach(field => field.addEventListener('input', () => {
        expressionInput.value = fields.map(input => input.value.trim() || '*').join(' ');
        run();
      }));
      commandInput.addEventListener('input', updateEntry);
      document.querySelectorAll('.cr-preset').forEach(button => button.addEventListener('click', () => {
        expressionInput.value = button.dataset.cron;
        syncFieldsFromExpression();
        run();
      }));
      document.getElementById('cr-copy-expression').addEventListener('click', () => copyText(expressionInput.value, 'Cron expression copied'));
      document.getElementById('cr-copy-entry').addEventListener('click', () => copyText(entry.value, 'Crontab entry copied'));
      syncFieldsFromExpression();
      run();
    }

    function renderChmodCalculator(mount) {
      const roles = ['Owner', 'Group', 'Others'];
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:14px;">
          <div>${fieldLabel('Operation')}<select id="ch-mode" class="ui-select"><option value="permissions">Build permissions</option><option value="octal">Octal → symbolic</option><option value="symbolic">Symbolic → octal</option><option value="umask">Calculate from umask</option></select></div>
          <div id="ch-editor">
            <div class="grid-3">
              ${roles.map((r, i) => `
                <div style="padding:12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);">
                  <div style="font-weight:600;margin-bottom:6px;">${r}</div>
                  <label style="display:block;font-size:13px;cursor:pointer;"><input type="checkbox" class="ch-b" data-r="${i}" data-v="4" checked> Read (4)</label>
                  <label style="display:block;font-size:13px;cursor:pointer;"><input type="checkbox" class="ch-b" data-r="${i}" data-v="2" ${i===0?'checked':''}> Write (2)</label>
                  <label style="display:block;font-size:13px;cursor:pointer;"><input type="checkbox" class="ch-b" data-r="${i}" data-v="1"> Execute (1)</label>
                </div>
              `).join('')}
            </div>
            <div style="margin-top:14px;padding:12px;border:1px solid rgba(148,163,184,.2);border-radius:10px;">
              <div style="font-weight:600;margin-bottom:6px;">Special permission bits</div>
              <div class="grid-3">
                <label style="font-size:13px;cursor:pointer;"><input type="checkbox" class="ch-special" data-bit="4"> Setuid (4)</label>
                <label style="font-size:13px;cursor:pointer;"><input type="checkbox" class="ch-special" data-bit="2"> Setgid (2)</label>
                <label style="font-size:13px;cursor:pointer;"><input type="checkbox" class="ch-special" data-bit="1"> Sticky (1)</label>
              </div>
            </div>
            <div class="grid-2" style="margin-top:14px;">
              <div style="padding:12px;border:1px solid rgba(148,163,184,.2);border-radius:10px;">${fieldLabel('Octal mode')}<div id="ch-oct" style="font-family:monospace;font-size:20px;font-weight:700;margin-top:3px;"></div></div>
              <div style="padding:12px;border:1px solid rgba(148,163,184,.2);border-radius:10px;">${fieldLabel('Symbolic mode')}<div id="ch-sym" style="font-family:monospace;font-size:20px;font-weight:700;margin-top:3px;overflow-wrap:anywhere;"></div></div>
            </div>
          </div>
          <div id="ch-converter" hidden>
            <div id="ch-value-label">${fieldLabel('Octal mode (000–777)')}</div>
            <input id="ch-value" type="text" value="755" class="ui-input">
            <div id="ch-result" role="status" aria-live="polite" style="margin-top:12px;font-family:monospace;white-space:pre-wrap;"></div>
            <div id="ch-error" role="alert" style="margin-top:8px;color:#ef4444;font-size:13px;"></div>
          </div>
          <button id="ch-copy" type="button" class="btn-sec" style="align-self:flex-start;">Copy result</button>
          <div style="font-size:12px;opacity:0.65;">The editor starts at 0644, a common regular-file mode. Special bits use the leading octal digit (setuid 4, setgid 2, sticky 1). Umask results assume new files start at 0666 and directories at 0777 before the mask is applied.</div>
        </div>
      `;
      const modeSelect = document.getElementById('ch-mode');
      const editor = document.getElementById('ch-editor');
      const converter = document.getElementById('ch-converter');
      const valueInput = document.getElementById('ch-value');
      const valueLabel = document.getElementById('ch-value-label');
      const result = document.getElementById('ch-result');
      const error = document.getElementById('ch-error');
      const copyButton = document.getElementById('ch-copy');

      function calc() {
        const v = [0, 0, 0];
        document.querySelectorAll('.ch-b:checked').forEach(el => { v[Number(el.dataset.r)] += Number(el.dataset.v); });
        const special = Array.from(document.querySelectorAll('.ch-special:checked'))
          .reduce((bits, element) => bits + Number(element.dataset.bit), 0);
        const octal = `${special ? special : '0'}${v.join('')}`;
        document.getElementById('ch-oct').textContent = octal;
        document.getElementById('ch-sym').textContent = symbolicFromParts(v, special);
      }
      function symbolicFromParts(permissions, special) {
        const chars = permissions.map(value => `${value & 4 ? 'r' : '-'}${value & 2 ? 'w' : '-'}${value & 1 ? 'x' : '-'}`);
        const specialChars = [
          [4, 0, 's', 'S'],
          [2, 1, 's', 'S'],
          [1, 2, 't', 'T']
        ];
        specialChars.forEach(([bit, role, lower, upper]) => {
          if (special & bit) chars[role] = `${chars[role].slice(0, 2)}${chars[role][2] === 'x' ? lower : upper}`;
        });
        return chars.join('');
      }
      function symbolicFromOctal(value) {
        const permissions = [6, 3, 0].map(shift => {
          const digit = (value >> shift) & 7;
          return digit;
        });
        return symbolicFromParts(permissions, (value >> 9) & 7);
      }
      function octalFromSymbolic(value) {
        const clean = value.trim().replace(/^[bcdlps-]/, '');
        if (!/^[r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-]$/.test(clean)) {
          throw new Error('Enter a symbolic mode such as rwxr-xr-x, rwSr-Sr-T, or drwxr-xr-x.');
        }
        const groups = clean.match(/.{3}/g);
        const permissions = groups.map(group =>
          (group[0] === 'r' ? 4 : 0) + (group[1] === 'w' ? 2 : 0) + (['x', 's', 't'].includes(group[2]) ? 1 : 0)
        );
        const special = (/[sS]/.test(groups[0]) ? 4 : 0) + (/[sS]/.test(groups[1]) ? 2 : 0) + (/[tT]/.test(groups[2]) ? 1 : 0);
        return `${special ? special : '0'}${permissions.join('')}`;
      }
      function runConversion() {
        const mode = modeSelect.value;
        const labels = {
          octal: 'Octal mode (000–7777)',
          symbolic: 'Symbolic mode (including s/S and t/T)',
          umask: 'Octal umask (for example 022)'
        };
        valueLabel.innerHTML = fieldLabel(labels[mode]);
        error.textContent = '';
        result.textContent = '';
        copyButton.disabled = false;
        try {
          const raw = valueInput.value.trim();
          if (mode === 'symbolic') {
            const octal = octalFromSymbolic(raw);
            result.textContent = `${raw}\nOctal mode: ${octal}`;
          } else if (mode === 'octal') {
            if (!/^[0-7]{3,4}$/.test(raw)) throw new Error('Enter a three- or four-digit octal permission mode from 000 to 7777.');
            const value = Number.parseInt(raw, 8);
            result.textContent = `Octal mode: ${raw.padStart(4, '0')}\nSymbolic mode: ${symbolicFromOctal(value)}`;
          } else {
            if (!/^[0-7]{3}$/.test(raw)) throw new Error('Enter exactly three octal digits from 000 to 777.');
            const value = Number.parseInt(raw, 8);
            const fileMode = 0o666 & ~value;
            const directoryMode = 0o777 & ~value;
            result.textContent = `Umask ${raw}\nNew file: ${fileMode.toString(8).padStart(3, '0')} (${symbolicFromOctal(fileMode)})\nNew directory: ${directoryMode.toString(8).padStart(3, '0')} (${symbolicFromOctal(directoryMode)})`;
          }
        } catch (conversionError) {
          error.textContent = conversionError.message;
          copyButton.disabled = true;
        }
      }
      function updateMode() {
        const isBuilder = modeSelect.value === 'permissions';
        editor.hidden = !isBuilder;
        converter.hidden = isBuilder;
        copyButton.disabled = false;
        if (!isBuilder) {
          valueInput.value = modeSelect.value === 'symbolic' ? 'rwxr-xr-x' : modeSelect.value === 'umask' ? '022' : '0755';
          runConversion();
        }
      }
      modeSelect.addEventListener('change', updateMode);
      valueInput.addEventListener('input', runConversion);
      document.querySelectorAll('.ch-b, .ch-special').forEach(el => el.addEventListener('change', calc));
      copyButton.addEventListener('click', () => {
        const text = modeSelect.value === 'permissions'
          ? `${document.getElementById('ch-oct').textContent} ${document.getElementById('ch-sym').textContent}`
          : result.textContent;
        copyText(text, 'Permission result copied');
      });
      calc();
    }

    function renderLoremIpsum(mount) {
      const pool = [
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
        'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
        'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
        'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
        'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
        'Curabitur pretium tincidunt lacus, nulla gravida orci a odio.',
        'Nullam varius, turpis et commodo pharetra, est eros bibendum elit, nec luctus magna felis sollicitudin mauris.',
        'Integer in mauris eu nibh euismod gravida, duis ac tellus et risus vulputate vehicula.',
        'Donec lobortis risus a elit, etiam tempor.',
        'Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae.'
      ];
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-3">
            <div>${fieldLabel('Paragraphs (1–25)')}<input id="li-n" type="number" min="1" max="25" value="3" class="ui-input"></div>
            <div>${fieldLabel('Sentences per paragraph (1–8)')}<input id="li-sentences" type="number" min="1" max="8" value="4" class="ui-input"></div>
            <div>${fieldLabel('Output format')}<select id="li-format" class="ui-select"><option value="plain">Plain text</option><option value="html">HTML paragraphs</option></select></div>
          </div>
          <label style="display:flex;gap:8px;align-items:center;font-size:13px;"><input id="li-start" type="checkbox" checked> Start with “Lorem ipsum dolor sit amet”</label>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <button id="li-generate" type="button" class="btn-pri">Generate again</button>
            <button id="li-copy" type="button" class="btn-sec">Copy</button>
            <span id="li-stats" style="font-size:12px;opacity:.72;"></span>
          </div>
          <textarea id="li-out" rows="10" readonly class="ui-textarea"></textarea>
        </div>
      `;
      const paragraphsInput = document.getElementById('li-n');
      const sentencesInput = document.getElementById('li-sentences');
      const formatSelect = document.getElementById('li-format');
      const startCheckbox = document.getElementById('li-start');
      const out = document.getElementById('li-out');
      function gen() {
        const paragraphCount = Math.min(25, Math.max(1, Number(paragraphsInput.value) || 1));
        const sentenceCount = Math.min(8, Math.max(1, Number(sentencesInput.value) || 1));
        paragraphsInput.value = String(paragraphCount);
        sentencesInput.value = String(sentenceCount);
        const paragraphs = Array.from({ length: paragraphCount }, (_, paragraphIndex) =>
          Array.from({ length: sentenceCount }, (_, sentenceIndex) => {
            if (paragraphIndex === 0 && sentenceIndex === 0 && startCheckbox.checked) return pool[0];
            return pool[1 + Math.floor(Math.random() * (pool.length - 1))];
          }).join(' ')
        );
        const text = formatSelect.value === 'html'
          ? paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('\n')
          : paragraphs.join('\n\n');
        out.value = text;
        const words = text.replace(/<[^>]*>/g, '').trim().split(/\s+/).filter(Boolean).length;
        document.getElementById('li-stats').textContent = `${paragraphCount} paragraphs · ${paragraphCount * sentenceCount} sentences · ${words} words`;
      }
      [paragraphsInput, sentencesInput, startCheckbox].forEach(control => control.addEventListener('input', gen));
      formatSelect.addEventListener('change', gen);
      document.getElementById('li-generate').addEventListener('click', gen);
      document.getElementById('li-copy').addEventListener('click', () => copyText(out.value, 'Placeholder text copied'));
      gen();
    }

    function renderTextInspector(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:14px;">
          <textarea id="ti-in" rows="5" class="ui-textarea">Measure characters, words, lines, and UTF-8 byte length instantly.</textarea>
          <div id="ti-out" class="grid-4"></div>
          <div id="ti-reading" class="grid-4"></div>
          <div>${fieldLabel('Most frequent words')}<div id="ti-frequency" class="grid-3"></div></div>
          <div style="font-size:12px;opacity:0.65;">Reading ease is an approximate English-language estimate; syllable counts are heuristic.</div>
        </div>
      `;
      const inp = document.getElementById('ti-in'), out = document.getElementById('ti-out');
      function run() {
        const t = inp.value;
        const analyzedWords = t.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || [];
        const words = analyzedWords.length;
        const lines = t ? t.split(/\r\n|\r|\n/).length : 0;
        const bytes = utf8ToBytes(t).length;
        const characters = Array.from(t).length;
        out.innerHTML = [['Characters', characters], ['Words', words], ['Lines', lines], ['UTF-8 bytes', bytes]].map(([k, v]) => `<div style="padding:12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);"><div style="font-size:11px;opacity:0.6;">${k}</div><div style="font-family:monospace;font-size:18px;font-weight:700;">${v}</div></div>`).join('');
        const sentences = t.split(/[.!?]+/).filter(sentence => sentence.trim());
        const frequencies = new Map();
        analyzedWords.forEach(word => {
          const normalized = word.toLowerCase();
          frequencies.set(normalized, (frequencies.get(normalized) || 0) + 1);
        });
        const averageWords = sentences.length ? analyzedWords.length / sentences.length : 0;
        const syllableCount = word => Math.max(1, (word.toLowerCase().match(/[aeiouy]+/g) || []).length - (word.toLowerCase().endsWith('e') ? 1 : 0));
        const averageSyllables = analyzedWords.length
          ? analyzedWords.reduce((sum, word) => sum + syllableCount(word), 0) / analyzedWords.length
          : 0;
        const readingEase = averageWords && analyzedWords.length
          ? 206.835 - 1.015 * averageWords - 84.6 * averageSyllables
          : null;
        const format = value => value === null ? 'N/A' : value.toFixed(1);
        document.getElementById('ti-reading').innerHTML = [
          ['Sentences', sentences.length],
          ['Unique words', frequencies.size],
          ['Average words / sentence', averageWords.toFixed(1)],
          ['Flesch Reading Ease', format(readingEase)]
        ].map(([label, value]) => `<div style="padding:12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);"><div style="font-size:11px;opacity:0.6;">${label}</div><div style="font-family:monospace;font-size:17px;font-weight:700;">${value}</div></div>`).join('');
        const topWords = [...frequencies.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 10);
        document.getElementById('ti-frequency').innerHTML = topWords.length
          ? topWords.map(([word, count]) => `<div style="padding:8px 10px;border-radius:8px;border:1px solid rgba(148,163,184,0.2);display:flex;justify-content:space-between;gap:8px;"><span>${escapeHtml(word)}</span><strong>${count}</strong></div>`).join('')
          : '<div style="font-size:13px;opacity:0.65;">No words to analyze.</div>';
      }
      inp.addEventListener('input', run);
      run();
    }

    function renderSlugify(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div>${fieldLabel('Title / Phrase')}<input id="sl-in" type="text" value="Build Clean URL Slugs Fast!" class="ui-input"></div>
          <div>
            ${fieldLabel('Slug')}
            <div style="display:flex;gap:8px;">
              <input id="sl-out" type="text" readonly class="ui-input">
              <button onclick="copyText(document.getElementById('sl-out').value, 'Slug copied')" class="btn-sec">Copy</button>
            </div>
          </div>
        </div>
      `;
      const inp = document.getElementById('sl-in'), out = document.getElementById('sl-out');
      function run() {
        out.value = inp.value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      }
      inp.addEventListener('input', run);
      run();
    }

    function renderTextSorter(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="ts-asc" class="btn-pri">Sort A → Z</button>
            <button id="ts-desc" class="btn-sec">Sort Z → A</button>
            <button id="ts-dedup" class="btn-sec">Remove Duplicates</button>
            <button onclick="copyText(document.getElementById('ts-in').value, 'Copied')" class="btn-sec">Copy</button>
          </div>
          <textarea id="ts-in" rows="8" class="ui-textarea">banana\napple\ncherry\napple\ndate</textarea>
        </div>
      `;
      const ta = document.getElementById('ts-in');
      const lines = () => ta.value.split(/\r?\n/);
      document.getElementById('ts-asc').addEventListener('click', () => { ta.value = lines().sort((a, b) => a.localeCompare(b)).join('\n'); });
      document.getElementById('ts-desc').addEventListener('click', () => { ta.value = lines().sort((a, b) => b.localeCompare(a)).join('\n'); });
      document.getElementById('ts-dedup').addEventListener('click', () => { ta.value = Array.from(new Set(lines())).join('\n'); });
    }

    function renderMarkdownPreview(mount) {
      const sample = `# Markdown Quick Preview\n\n- **Bold** and *italic* text\n- \`inline code\` snippets\n\n> Blockquote note for documentation.`;
      mount.innerHTML = `
        <div class="tool-panel">
          <div class="grid-2">
            <div>${fieldLabel('Markdown')}<textarea id="md-in" rows="10" class="ui-textarea">${sample}</textarea></div>
            <div>${fieldLabel('Preview')}<div id="md-out" class="ui-textarea" style="font-family:inherit;min-height:220px;"></div></div>
          </div>
        </div>
      `;
      const inp = document.getElementById('md-in'), out = document.getElementById('md-out');
      function renderMd() {
        const html = escapeHtml(inp.value)
          .replace(/^### (.*)$/gm, '<h3>$1</h3>')
          .replace(/^## (.*)$/gm, '<h2>$1</h2>')
          .replace(/^# (.*)$/gm, '<h1>$1</h1>')
          .replace(/^&gt; (.*)$/gm, '<blockquote style="border-left:3px solid #10b981;padding-left:10px;opacity:0.85;margin:6px 0;">$1</blockquote>')
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*(.*?)\*/g, '<em>$1</em>')
          .replace(/`([^`]+)`/g, '<code style="padding:1px 5px;border-radius:5px;background:rgba(148,163,184,0.2);">$1</code>')
          .replace(/^- (.*)$/gm, '<li>$1</li>')
          .replace(/\n/g, '<br>');
        out.innerHTML = html;
      }
      inp.addEventListener('input', renderMd);
      renderMd();
    }

    function renderQrGenerator(mount) {
      mount.innerHTML = `
        <div class="tool-panel">
          <div class="grid-2" style="align-items:center;">
            <div style="display:flex;flex-direction:column;gap:12px;">
              <div>${fieldLabel('Text or URL')}<textarea id="qr-in" rows="4" maxlength="120" class="ui-textarea">https://example.com/devbox</textarea></div>
              <div style="display:flex;gap:8px;">
                <button id="qr-dl" class="btn-pri">Download PNG</button>
                <button onclick="copyText(document.getElementById('qr-in').value, 'Copied')" class="btn-sec">Copy Text</button>
              </div>
            </div>
            <div style="display:flex;justify-content:center;padding:16px;border-radius:14px;background:#fff;">
              <canvas id="qr-cv" width="220" height="220"></canvas>
            </div>
          </div>
        </div>
      `;
      const inp = document.getElementById('qr-in'), cv = document.getElementById('qr-cv');
      function draw() {
        const ctx = cv.getContext('2d');
        const size = 25, scale = Math.floor(cv.width / size), off = Math.floor((cv.width - size * scale) / 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, cv.width, cv.height);
        const grid = Array.from({ length: size }, () => Array(size).fill(false));
        const resv = Array.from({ length: size }, () => Array(size).fill(false));
        function finder(r0, c0) {
          for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
            const rr = r0 + r, cc = c0 + c;
            if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
            resv[rr][cc] = true;
            grid[rr][cc] = (r === 0 || r === 6 || c === 0 || c === 6) || (r >= 2 && r <= 4 && c >= 2 && c <= 4);
          }
        }
        finder(0, 0); finder(0, size - 7); finder(size - 7, 0);
        for (let i = 8; i < size - 8; i++) { grid[6][i] = i % 2 === 0; resv[6][i] = true; grid[i][6] = i % 2 === 0; resv[i][6] = true; }
        const bytes = utf8ToBytes(inp.value || ' ');
        const bits = [0, 1, 0, 0];
        const len = Math.min(255, bytes.length);
        for (let i = 7; i >= 0; i--) bits.push((len >> i) & 1);
        for (let i = 0; i < len; i++) for (let b = 7; b >= 0; b--) bits.push((bytes[i] >> b) & 1);
        while (bits.length < 320) bits.push(0);
        let idx = 0;
        for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
          if (resv[r][c]) continue;
          grid[r][c] = ((bits[idx % bits.length] ^ ((r + c) % 2)) === 1);
          idx++;
        }
        ctx.fillStyle = '#0f172a';
        for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
          if (grid[r][c]) ctx.fillRect(off + c * scale, off + r * scale, scale, scale);
        }
      }
      inp.addEventListener('input', draw);
      document.getElementById('qr-dl').addEventListener('click', () => {
        const a = document.createElement('a');
        a.download = 'matrix-code.png';
        a.href = cv.toDataURL('image/png');
        a.click();
        showToast('PNG downloaded');
      });
      draw();
    }

    function renderPercentageCalc(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:16px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:13.5px;">
            <span>What is</span>
            <input id="pc-p" type="number" step="any" value="15" class="ui-input" style="width:90px;">
            <span>% of</span>
            <input id="pc-v" type="number" step="any" value="240" class="ui-input" style="width:110px;">
            <span>=</span>
            <strong id="pc-r1" style="font-family:monospace;font-size:16px;color:#10b981;"></strong>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:13.5px;">
            <span>Change from</span>
            <input id="pc-a" type="number" step="any" value="80" class="ui-input" style="width:100px;">
            <span>to</span>
            <input id="pc-b" type="number" step="any" value="100" class="ui-input" style="width:100px;">
            <span>=</span>
            <strong id="pc-r2" style="font-family:monospace;font-size:16px;color:#10b981;"></strong>
          </div>
        </div>
      `;
      function calc() {
        const p = Number(document.getElementById('pc-p').value) || 0;
        const v = Number(document.getElementById('pc-v').value) || 0;
        document.getElementById('pc-r1').textContent = ((p / 100) * v).toLocaleString(undefined, { maximumFractionDigits: 6 });
        const a = Number(document.getElementById('pc-a').value) || 0;
        const b = Number(document.getElementById('pc-b').value) || 0;
        document.getElementById('pc-r2').textContent = a === 0 ? 'N/A' : `${(((b - a) / Math.abs(a)) * 100).toFixed(2)}%`;
      }
      ['pc-p', 'pc-v', 'pc-a', 'pc-b'].forEach(id => document.getElementById(id).addEventListener('input', calc));
      calc();
    }

    function renderAspectRatio(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:14px;">
          <div class="grid-3">
            <div>${fieldLabel('Width (px)')}<input id="ar-w" type="number" min="1" value="1920" class="ui-input"></div>
            <div>${fieldLabel('Height (px)')}<input id="ar-h" type="number" min="1" value="1080" class="ui-input"></div>
            <div>${fieldLabel('Ratio')}<input id="ar-out" type="text" readonly class="ui-input"></div>
          </div>
        </div>
      `;
      function gcd(a, b) { return b ? gcd(b, a % b) : a; }
      function calc() {
        const w = Math.max(1, Math.floor(Number(document.getElementById('ar-w').value) || 1));
        const h = Math.max(1, Math.floor(Number(document.getElementById('ar-h').value) || 1));
        const d = gcd(w, h);
        document.getElementById('ar-out').value = `${w / d}:${h / d} (${(w / h).toFixed(3)})`;
      }
      ['ar-w', 'ar-h'].forEach(id => document.getElementById(id).addEventListener('input', calc));
      calc();
    }

    function renderFileBase64(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div>${fieldLabel('Choose File')}<input id="fb-f" type="file" class="ui-input"></div>
          <div id="fb-info" style="font-size:12.5px;opacity:0.8;"></div>
          <div>
            ${fieldLabel('Data URL / Base64')}
            <textarea id="fb-out" rows="7" readonly class="ui-textarea"></textarea>
          </div>
          <div><button onclick="copyText(document.getElementById('fb-out').value, 'Data URL copied')" class="btn-sec">Copy Output</button></div>
        </div>
      `;
      document.getElementById('fb-f').addEventListener('change', e => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        document.getElementById('fb-info').textContent = `Name: ${file.name} | Type: ${file.type || 'application/octet-stream'} | Size: ${file.size.toLocaleString()} bytes`;
        const reader = new FileReader();
        reader.onload = () => { document.getElementById('fb-out').value = String(reader.result || ''); };
        reader.readAsDataURL(file);
      });
    }

    function renderUlidNanoid(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:14px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <label style="font-size:13px;">NanoID Length: <input id="un-len" type="number" min="4" max="64" value="21" class="ui-input" style="width:76px;display:inline-block;"></label>
            <button id="un-gen" class="btn-pri">Generate</button>
          </div>
          <div>
            ${fieldLabel('ULID (26 chars, Crockford Base32)')}
            <div style="display:flex;gap:8px;"><input id="un-ulid" type="text" readonly class="ui-input"><button onclick="copyText(document.getElementById('un-ulid').value, 'ULID copied')" class="btn-sec">Copy</button></div>
          </div>
          <div>
            ${fieldLabel('NanoID')}
            <div style="display:flex;gap:8px;"><input id="un-nano" type="text" readonly class="ui-input"><button onclick="copyText(document.getElementById('un-nano').value, 'NanoID copied')" class="btn-sec">Copy</button></div>
          </div>
        </div>
      `;
      const crock = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
      const nanoPool = 'useandom-26T198340PW75pxOXGH4PJVtgw6Z5NC6Hpx1oijrtW6';
      function gen() {
        const now = Date.now();
        let tStr = '';
        let rem = now;
        for (let i = 0; i < 10; i++) { tStr = crock[rem % 32] + tStr; rem = Math.floor(rem / 32); }
        const rnd = new Uint8Array(16);
        crypto.getRandomValues(rnd);
        let rStr = '';
        for (let i = 0; i < 16; i++) rStr += crock[rnd[i] % 32];
        document.getElementById('un-ulid').value = tStr + rStr;

        const nLen = Math.min(64, Math.max(4, Number(document.getElementById('un-len').value) || 21));
        const nRnd = new Uint8Array(nLen);
        crypto.getRandomValues(nRnd);
        let nStr = '';
        for (let i = 0; i < nLen; i++) nStr += nanoPool[nRnd[i] % nanoPool.length];
        document.getElementById('un-nano').value = nStr;
      }
      document.getElementById('un-gen').addEventListener('click', gen);
      document.getElementById('un-len').addEventListener('input', gen);
      gen();
    }

    function renderChecksumVerifier(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div>${fieldLabel('Expected Hash / Checksum')}<input id="cv-a" type="text" value="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855" class="ui-input"></div>
          <div>${fieldLabel('Actual Hash / Checksum')}<input id="cv-b" type="text" value="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855" class="ui-input"></div>
          <div id="cv-res" style="padding:12px;border-radius:10px;font-weight:600;font-size:13.5px;"></div>
        </div>
      `;
      function cmp() {
        const a = document.getElementById('cv-a').value.trim().toLowerCase();
        const b = document.getElementById('cv-b').value.trim().toLowerCase();
        const res = document.getElementById('cv-res');
        if (!a || !b) { res.textContent = 'Enter both values to compare'; res.style.color = '#94a3b8'; return; }
        if (a === b) { res.textContent = '✓ Match — checksums are identical'; res.style.color = '#10b981'; }
        else { res.textContent = '✕ Mismatch — checksums differ'; res.style.color = '#ef4444'; }
      }
      ['cv-a', 'cv-b'].forEach(id => document.getElementById(id).addEventListener('input', cmp));
      cmp();
    }

    function renderRot13Caesar(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <span style="font-size:13px;">Shift: <strong id="rc-sv">13</strong></span>
            <input id="rc-s" type="range" min="-25" max="25" value="13" style="width:180px;">
            <button id="rc-rot13" class="btn-sec">ROT13</button>
          </div>
          <div class="grid-2">
            <div>${fieldLabel('Input')}<textarea id="rc-in" rows="5" class="ui-textarea">Attack at dawn! Developer Toolbox 2026.</textarea></div>
            <div>${fieldLabel('Output')}<textarea id="rc-out" rows="5" readonly class="ui-textarea"></textarea></div>
          </div>
        </div>
      `;
      const sEl = document.getElementById('rc-s');
      function shiftChar(ch, k) {
        const code = ch.charCodeAt(0);
        if (code >= 65 && code <= 90) return String.fromCharCode(((code - 65 + k) % 26 + 26) % 26 + 65);
        if (code >= 97 && code <= 122) return String.fromCharCode(((code - 97 + k) % 26 + 26) % 26 + 97);
        return ch;
      }
      function run() {
        const k = Number(sEl.value) || 0;
        document.getElementById('rc-sv').textContent = k;
        document.getElementById('rc-out').value = Array.from(document.getElementById('rc-in').value).map(c => shiftChar(c, k)).join('');
      }
      document.getElementById('rc-rot13').addEventListener('click', () => { sEl.value = 13; run(); });
      ['rc-s', 'rc-in'].forEach(id => document.getElementById(id).addEventListener('input', run));
      run();
    }

    function renderJsonXml(mount) {
      const sample = JSON.stringify({ note: { to: 'Dev', from: 'Ops', priority: 2 } }, null, 2);
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;">
            <button id="jx-to-xml" class="btn-pri">JSON → XML</button>
            <button id="jx-to-json" class="btn-sec">XML → JSON</button>
            <button onclick="copyText(document.getElementById('jx-xml').value, 'XML copied')" class="btn-sec">Copy XML</button>
          </div>
          <div class="grid-2">
            <div>${fieldLabel('JSON')}<textarea id="jx-json" rows="9" class="ui-textarea">${sample}</textarea></div>
            <div>${fieldLabel('XML')}<textarea id="jx-xml" rows="9" class="ui-textarea"></textarea></div>
          </div>
          <div id="jx-err" style="font-size:12px;color:#ef4444;"></div>
        </div>
      `;
      const jEl = document.getElementById('jx-json'), xEl = document.getElementById('jx-xml'), err = document.getElementById('jx-err');
      function objToXml(obj, tag = 'root', depth = 0) {
        const pad = '  '.repeat(depth);
        if (obj === null || typeof obj !== 'object') return `${pad}<${tag}>${escapeHtml(String(obj ?? ''))}</${tag}>`;
        if (Array.isArray(obj)) return obj.map(item => objToXml(item, 'item', depth)).join('\n');
        const inner = Object.entries(obj).map(([k, v]) => objToXml(v, k.replace(/[^a-zA-Z0-9_-]/g, '_'), depth + 1)).join('\n');
        return `${pad}<${tag}>\n${inner}\n${pad}</${tag}>`;
      }
      function domToObj(node) {
        const kids = Array.from(node.children);
        if (!kids.length) return node.textContent;
        const out = {};
        for (const ch of kids) {
          const val = domToObj(ch);
          if (ch.nodeName in out) {
            if (!Array.isArray(out[ch.nodeName])) out[ch.nodeName] = [out[ch.nodeName]];
            out[ch.nodeName].push(val);
          } else out[ch.nodeName] = val;
        }
        return out;
      }
      document.getElementById('jx-to-xml').addEventListener('click', () => {
        try {
          const parsed = JSON.parse(jEl.value);
          xEl.value = '<?xml version="1.0" encoding="UTF-8"?>\n' + objToXml(parsed, 'root', 0);
          err.textContent = '';
        } catch (e) { err.textContent = e.message; }
      });
      document.getElementById('jx-to-json').addEventListener('click', () => {
        try {
          const doc = new DOMParser().parseFromString(xEl.value, 'application/xml');
          if (doc.querySelector('parsererror')) throw new Error('Malformed XML');
          jEl.value = JSON.stringify(domToObj(doc.documentElement), null, 2);
          err.textContent = '';
        } catch (e) { err.textContent = e.message; }
      });
      document.getElementById('jx-to-xml').click();
    }

    function renderCssUnitConverter(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:14px;">
          <div class="grid-4">
            <div>${fieldLabel('Base Font (px)')}<input id="cu-base" type="number" min="1" step="any" value="16" class="ui-input"></div>
            <div>${fieldLabel('Pixels (px)')}<input id="cu-px" type="number" step="any" value="24" class="ui-input"></div>
            <div>${fieldLabel('REM')}<input id="cu-rem" type="number" step="any" class="ui-input"></div>
            <div>${fieldLabel('EM')}<input id="cu-em" type="number" step="any" class="ui-input"></div>
          </div>
        </div>
      `;
      const bEl = document.getElementById('cu-base'), pxEl = document.getElementById('cu-px'), remEl = document.getElementById('cu-rem'), emEl = document.getElementById('cu-em');
      function fromPx() {
        const base = Number(bEl.value) || 16;
        const px = Number(pxEl.value) || 0;
        remEl.value = Number((px / base).toFixed(4));
        emEl.value = Number((px / base).toFixed(4));
      }
      function fromRem() {
        const base = Number(bEl.value) || 16;
        const rem = Number(remEl.value) || 0;
        pxEl.value = Number((rem * base).toFixed(4));
        emEl.value = rem;
      }
      pxEl.addEventListener('input', fromPx);
      bEl.addEventListener('input', fromPx);
      remEl.addEventListener('input', fromRem);
      emEl.addEventListener('input', () => { remEl.value = emEl.value; fromRem(); });
      fromPx();
    }

    function renderAsciiConverter(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div>${fieldLabel('Text to Inspect')}<input id="ac-in" type="text" value="API v2 ✓" class="ui-input"></div>
          <div id="ac-out" style="display:flex;flex-wrap:wrap;gap:8px;"></div>
        </div>
      `;
      const inp = document.getElementById('ac-in'), out = document.getElementById('ac-out');
      function run() {
        const chars = Array.from(inp.value);
        out.innerHTML = chars.map(ch => {
          const cp = ch.codePointAt(0);
          return `<div style="padding:8px 10px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);min-width:86px;text-align:center;"><div style="font-size:16px;font-weight:700;">${escapeHtml(ch)}</div><div style="font-family:monospace;font-size:11px;opacity:0.75;">DEC ${cp}</div><div style="font-family:monospace;font-size:11px;color:#10b981;">U+${cp.toString(16).toUpperCase().padStart(4, '0')}</div></div>`;
        }).join('');
      }
      inp.addEventListener('input', run);
      run();
    }

    function renderQueryStringBuilder(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div>${fieldLabel('Key / Value Lines (one key=value per line)')}<textarea id="qs-in" rows="5" class="ui-textarea">page=1\nlimit=25\nsort=created_at\nq=hello world</textarea></div>
          <div>
            ${fieldLabel('Encoded Query String')}
            <div style="display:flex;gap:8px;"><input id="qs-out" type="text" readonly class="ui-input"><button onclick="copyText(document.getElementById('qs-out').value, 'Query copied')" class="btn-sec">Copy</button></div>
          </div>
        </div>
      `;
      const inp = document.getElementById('qs-in'), out = document.getElementById('qs-out');
      function run() {
        const sp = new URLSearchParams();
        inp.value.split(/\r?\n/).forEach(line => {
          const idx = line.indexOf('=');
          if (idx > 0) sp.append(line.slice(0, idx).trim(), line.slice(idx + 1).trim());
        });
        const str = sp.toString();
        out.value = str ? '?' + str : '';
      }
      inp.addEventListener('input', run);
      run();
    }

    function renderCurlBuilder(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-3">
            <div>${fieldLabel('Method')}<select id="cb-m" class="ui-select"><option>GET</option><option selected>POST</option><option>PUT</option><option>PATCH</option><option>DELETE</option></select></div>
            <div>${fieldLabel('URL')}<input id="cb-u" type="text" value="https://api.example.com/v1/items" class="ui-input"></div>
            <div>${fieldLabel('Bearer Token (Optional)')}<input id="cb-t" type="text" placeholder="eyJ..." class="ui-input"></div>
          </div>
          <div>${fieldLabel('JSON Body (for POST/PUT/PATCH)')}<textarea id="cb-b" rows="4" class="ui-textarea">{"name":"widget","active":true}</textarea></div>
          <div>
            ${fieldLabel('Generated cURL Command')}
            <textarea id="cb-out" rows="5" readonly class="ui-textarea"></textarea>
            <div style="margin-top:8px;"><button onclick="copyText(document.getElementById('cb-out').value, 'cURL copied')" class="btn-sec">Copy cURL</button></div>
          </div>
        </div>
      `;
      function run() {
        const m = document.getElementById('cb-m').value;
        const u = document.getElementById('cb-u').value.trim();
        const t = document.getElementById('cb-t').value.trim();
        const b = document.getElementById('cb-b').value.trim();
        const parts = [`curl -X ${m} '${u.replace(/'/g, "'\\''")}'`];
        if (b && ['POST', 'PUT', 'PATCH'].includes(m)) parts.push(`  -H 'Content-Type: application/json'`);
        if (t) parts.push(`  -H 'Authorization: Bearer ${t.replace(/'/g, "'\\''")}'`);
        if (b && ['POST', 'PUT', 'PATCH'].includes(m)) parts.push(`  -d '${b.replace(/'/g, "'\\''")}'`);
        document.getElementById('cb-out').value = parts.join(' \\\n');
      }
      ['cb-m', 'cb-u', 'cb-t', 'cb-b'].forEach(id => document.getElementById(id).addEventListener('input', run));
      run();
    }

    function renderIpv4HexBin(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div>${fieldLabel('IPv4 Address')}<input id="ih-in" type="text" value="10.0.1.254" class="ui-input"></div>
          <div id="ih-out" class="grid-2"></div>
        </div>
      `;
      function run() {
        const p = document.getElementById('ih-in').value.trim().split('.');
        const out = document.getElementById('ih-out');
        if (p.length !== 4 || p.some(x => !/^\d+$/.test(x) || Number(x) < 0 || Number(x) > 255)) {
          out.innerHTML = `<div style="color:#ef4444;">Invalid IPv4 address</div>`;
          return;
        }
        const octs = p.map(Number);
        const u32 = ((octs[0] << 24) | (octs[1] << 16) | (octs[2] << 8) | octs[3]) >>> 0;
        const rows = [
          ['32-bit Unsigned Int', String(u32)],
          ['Hexadecimal', '0x' + u32.toString(16).toUpperCase().padStart(8, '0')],
          ['Dotted Hex', octs.map(n => n.toString(16).toUpperCase().padStart(2, '0')).join('.')],
          ['Dotted Binary', octs.map(n => n.toString(2).padStart(8, '0')).join('.')]
        ];
        out.innerHTML = rows.map(([k, v]) => `<div style="padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);"><div style="font-size:11px;opacity:0.6;">${k}</div><div style="font-family:monospace;font-size:13px;margin-top:3px;word-break:break-all;">${escapeHtml(v)}</div></div>`).join('');
      }
      document.getElementById('ih-in').addEventListener('input', run);
      run();
    }

    function renderJsonKeySorter(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;">
            <button id="jk-btn" class="btn-pri">Sort Keys</button>
            <button onclick="copyText(document.getElementById('jk-out').value, 'Sorted JSON copied')" class="btn-sec">Copy</button>
          </div>
          <div class="grid-2">
            <div>${fieldLabel('Input JSON')}<textarea id="jk-in" rows="9" class="ui-textarea">{"z":1,"a":{"d":4,"b":2,"c":3},"m":true}</textarea></div>
            <div>${fieldLabel('Sorted JSON')}<textarea id="jk-out" rows="9" readonly class="ui-textarea"></textarea></div>
          </div>
          <div id="jk-err" style="font-size:12px;color:#ef4444;"></div>
        </div>
      `;
      function sortDeep(val) {
        if (Array.isArray(val)) return val.map(sortDeep);
        if (val && typeof val === 'object') {
          const out = {};
          Object.keys(val).sort().forEach(k => { out[k] = sortDeep(val[k]); });
          return out;
        }
        return val;
      }
      function run() {
        const err = document.getElementById('jk-err');
        try {
          document.getElementById('jk-out').value = JSON.stringify(sortDeep(JSON.parse(document.getElementById('jk-in').value)), null, 2);
          err.textContent = '';
        } catch (e) { err.textContent = e.message; }
      }
      document.getElementById('jk-btn').addEventListener('click', run);
      document.getElementById('jk-in').addEventListener('input', run);
      run();
    }

    function renderCssMinifier(mount) {
      const sample = `.card {\n  /* comment */\n  padding: 16px;\n  border-radius: 12px;\n  color: #10b981;\n}`;
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;">
            <button id="cm-min" class="btn-pri">Minify CSS</button>
            <button id="cm-fmt" class="btn-sec">Beautify CSS</button>
            <button onclick="copyText(document.getElementById('cm-out').value, 'CSS copied')" class="btn-sec">Copy</button>
          </div>
          <div class="grid-2">
            <div>${fieldLabel('Input CSS')}<textarea id="cm-in" rows="9" class="ui-textarea">${sample}</textarea></div>
            <div>${fieldLabel('Output CSS')}<textarea id="cm-out" rows="9" readonly class="ui-textarea"></textarea></div>
          </div>
        </div>
      `;
      const inp = document.getElementById('cm-in'), out = document.getElementById('cm-out');
      function minify() {
        out.value = inp.value.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{}:;,])\s*/g, '$1').replace(/;}/g, '}').trim();
      }
      function beautify() {
        const min = inp.value.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim();
        out.value = min.replace(/\{/g, ' {\n  ').replace(/;/g, ';\n  ').replace(/  \}/g, '}\n').replace(/\}/g, '}\n').trim();
      }
      document.getElementById('cm-min').addEventListener('click', minify);
      document.getElementById('cm-fmt').addEventListener('click', beautify);
      minify();
    }

    function renderRegexCheatsheet(mount) {
      const rows = [
        ['\\d / \\D', 'Digit [0-9] / Non-digit'],
        ['\\w / \\W', 'Word char [A-Za-z0-9_] / Non-word'],
        ['\\s / \\S', 'Whitespace / Non-whitespace'],
        ['^ / $', 'Start / End of line (with m flag)'],
        ['(a|b)', 'Alternation group; (?:...) non-capturing'],
        ['(?=...)', 'Positive lookahead; (?<!...) lookbehind'],
        ['+? / *? / {n,m}', 'Lazy quantifiers and bounded repetition']
      ];
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:8px;">
          ${rows.map(([tok, desc]) => `<div style="padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);display:flex;gap:14px;align-items:center;"><code style="min-width:140px;font-weight:700;color:#10b981;">${escapeHtml(tok)}</code><span style="font-size:13px;">${escapeHtml(desc)}</span></div>`).join('')}
        </div>
      `;
    }

    function renderLinePrefixSuffix(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-3">
            <div>${fieldLabel('Prefix')}<input id="lp-pre" type="text" value="- " class="ui-input"></div>
            <div>${fieldLabel('Suffix')}<input id="lp-suf" type="text" value="" class="ui-input"></div>
            <div>${fieldLabel('Join With')}<select id="lp-join" class="ui-select"><option value="newline" selected>Newline</option><option value=", ">Comma + Space</option><option value=",">Comma</option></select></div>
          </div>
          <div class="grid-2">
            <div>${fieldLabel('Lines')}<textarea id="lp-in" rows="6" class="ui-textarea">alpha\nbeta\ngamma</textarea></div>
            <div>${fieldLabel('Result')}<textarea id="lp-out" rows="6" readonly class="ui-textarea"></textarea></div>
          </div>
          <div><button onclick="copyText(document.getElementById('lp-out').value, 'Result copied')" class="btn-sec">Copy Result</button></div>
        </div>
      `;
      function run() {
        const pre = document.getElementById('lp-pre').value;
        const suf = document.getElementById('lp-suf').value;
        const j = document.getElementById('lp-join').value === 'newline' ? '\n' : document.getElementById('lp-join').value;
        const lines = document.getElementById('lp-in').value.split(/\r?\n/).filter(l => l.length > 0).map(l => pre + l + suf);
        document.getElementById('lp-out').value = lines.join(j);
      }
      ['lp-pre', 'lp-suf', 'lp-join', 'lp-in'].forEach(id => document.getElementById(id).addEventListener('input', run));
      run();
    }

    function renderTextReverser(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;">
            <button id="tr-ch" class="btn-pri">Reverse Characters</button>
            <button id="tr-ln" class="btn-sec">Reverse Line Order</button>
            <button onclick="copyText(document.getElementById('tr-in').value, 'Copied')" class="btn-sec">Copy</button>
          </div>
          <textarea id="tr-in" rows="6" class="ui-textarea">First line\nSecond line\nThird line</textarea>
        </div>
      `;
      const ta = document.getElementById('tr-in');
      document.getElementById('tr-ch').addEventListener('click', () => { ta.value = Array.from(ta.value).reverse().join(''); });
      document.getElementById('tr-ln').addEventListener('click', () => { ta.value = ta.value.split(/\r?\n/).reverse().join('\n'); });
    }

    function renderFindReplace(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-3">
            <div>${fieldLabel('Find')}<input id="fr-f" type="text" value="foo" class="ui-input"></div>
            <div>${fieldLabel('Replace With')}<input id="fr-r" type="text" value="bar" class="ui-input"></div>
            <div style="display:flex;align-items:flex-end;padding-bottom:6px;"><label style="font-size:13px;cursor:pointer;"><input id="fr-rx" type="checkbox"> Treat Find as Regex (g)</label></div>
          </div>
          <div>${fieldLabel('Text')}<textarea id="fr-t" rows="5" class="ui-textarea">foo bar foo baz foo</textarea></div>
          <div style="display:flex;gap:8px;"><button id="fr-btn" class="btn-pri">Replace All</button><button onclick="copyText(document.getElementById('fr-t').value, 'Copied')" class="btn-sec">Copy Text</button></div>
        </div>
      `;
      document.getElementById('fr-btn').addEventListener('click', () => {
        const f = document.getElementById('fr-f').value;
        const r = document.getElementById('fr-r').value;
        const ta = document.getElementById('fr-t');
        if (!f) return;
        try {
          if (document.getElementById('fr-rx').checked) {
            ta.value = ta.value.replace(new RegExp(f, 'g'), r);
          } else {
            ta.value = ta.value.split(f).join(r);
          }
          showToast('Replaced matches');
        } catch (e) { showToast(e.message, true); }
      });
    }

    function renderGitCommitBuilder(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-3">
            <div>${fieldLabel('Type')}<select id="gc-type" class="ui-select"><option value="feat" selected>feat</option><option value="fix">fix</option><option value="chore">chore</option><option value="docs">docs</option><option value="refactor">refactor</option><option value="test">test</option></select></div>
            <div>${fieldLabel('Scope (Optional)')}<input id="gc-scope" type="text" value="api" class="ui-input"></div>
            <div style="display:flex;align-items:flex-end;padding-bottom:6px;"><label style="font-size:13px;cursor:pointer;"><input id="gc-brk" type="checkbox"> Breaking Change (!)</label></div>
          </div>
          <div>${fieldLabel('Subject')}<input id="gc-sub" type="text" value="add pagination support to items endpoint" class="ui-input"></div>
          <div>
            ${fieldLabel('Commit Message')}
            <div style="display:flex;gap:8px;"><input id="gc-out" type="text" readonly class="ui-input"><button onclick="copyText(document.getElementById('gc-out').value, 'Commit message copied')" class="btn-sec">Copy</button></div>
          </div>
        </div>
      `;
      function run() {
        const type = document.getElementById('gc-type').value;
        const scope = document.getElementById('gc-scope').value.trim();
        const brk = document.getElementById('gc-brk').checked ? '!' : '';
        const sub = document.getElementById('gc-sub').value.trim();
        document.getElementById('gc-out').value = `${type}${scope ? `(${scope})` : ''}${brk}: ${sub}`;
      }
      ['gc-type', 'gc-scope', 'gc-brk', 'gc-sub'].forEach(id => document.getElementById(id).addEventListener('input', run));
      run();
    }

    function renderHttpStatusLookup(mount) {
      const codes = [
        [100, 'Continue', 'Server received the request headers; client may send the body'],
        [101, 'Switching Protocols', 'Server is switching protocols as requested'],
        [102, 'Processing', 'Request is still being processed (WebDAV)'],
        [103, 'Early Hints', 'Preliminary response with hints such as preload links'],
        [200, 'OK', 'Request succeeded'], [201, 'Created', 'Resource was created'], [202, 'Accepted', 'Accepted for processing; completion is not guaranteed'],
        [203, 'Non-Authoritative Information', 'Returned metadata differs from the origin response'], [204, 'No Content', 'Succeeded with no response body'],
        [205, 'Reset Content', 'Client should reset the document view'], [206, 'Partial Content', 'Server returned a requested byte range'],
        [207, 'Multi-Status', 'Multiple independent response statuses (WebDAV)'], [208, 'Already Reported', 'DAV members were already listed in an earlier response'],
        [226, 'IM Used', 'Response includes instance-manipulation results'],
        [300, 'Multiple Choices', 'Multiple representations are available'], [301, 'Moved Permanently', 'Resource has a new permanent URI'],
        [302, 'Found', 'Temporary redirect; user agent may change the method'], [303, 'See Other', 'Retrieve another URI, usually with GET'],
        [304, 'Not Modified', 'Cached representation is still valid'], [307, 'Temporary Redirect', 'Temporary redirect that preserves the method'],
        [308, 'Permanent Redirect', 'Permanent redirect that preserves the method'],
        [400, 'Bad Request', 'Malformed syntax or invalid request parameters'], [401, 'Unauthorized', 'Authentication is required or failed'],
        [402, 'Payment Required', 'Reserved for future use; some APIs use it for billing'], [403, 'Forbidden', 'Request understood but access is denied'],
        [404, 'Not Found', 'Target resource does not exist or is not disclosed'], [405, 'Method Not Allowed', 'Method is not supported for this resource'],
        [406, 'Not Acceptable', 'No representation matches the request Accept headers'], [407, 'Proxy Authentication Required', 'Authenticate with the proxy'],
        [408, 'Request Timeout', 'Server timed out waiting for the request'], [409, 'Conflict', 'Request conflicts with current resource state'],
        [410, 'Gone', 'Resource is permanently unavailable'], [411, 'Length Required', 'Request must include Content-Length'],
        [412, 'Precondition Failed', 'A conditional request header evaluated false'], [413, 'Content Too Large', 'Request body exceeds the allowed size'],
        [414, 'URI Too Long', 'Request target exceeds the supported length'], [415, 'Unsupported Media Type', 'Request representation format is unsupported'],
        [416, 'Range Not Satisfiable', 'Requested byte range cannot be served'], [417, 'Expectation Failed', 'The Expect request header cannot be met'],
        [418, "I'm a teapot", 'April Fools status defined by RFC 2324'], [421, 'Misdirected Request', 'Request was sent to a server unable to produce a response'],
        [422, 'Unprocessable Content', 'Content type and syntax are understood but instructions cannot be processed'],
        [423, 'Locked', 'Resource is locked (WebDAV)'], [424, 'Failed Dependency', 'Request failed because a dependent request failed (WebDAV)'],
        [425, 'Too Early', 'Server is unwilling to risk replaying an early request'], [426, 'Upgrade Required', 'Client must switch to a different protocol'],
        [428, 'Precondition Required', 'Server requires a conditional request'], [429, 'Too Many Requests', 'Client exceeded a rate limit'],
        [431, 'Request Header Fields Too Large', 'Request headers exceed server limits'], [451, 'Unavailable For Legal Reasons', 'Access is blocked for legal reasons'],
        [500, 'Internal Server Error', 'Unexpected server-side failure'], [501, 'Not Implemented', 'Server does not support the requested functionality'],
        [502, 'Bad Gateway', 'Gateway received an invalid upstream response'], [503, 'Service Unavailable', 'Server is overloaded or in maintenance'],
        [504, 'Gateway Timeout', 'Gateway timed out waiting for an upstream server'], [505, 'HTTP Version Not Supported', 'Server does not support the request HTTP version'],
        [506, 'Variant Also Negotiates', 'Content negotiation configuration caused a circular reference'],
        [507, 'Insufficient Storage', 'Server cannot store the representation (WebDAV)'], [508, 'Loop Detected', 'Server detected an infinite request loop (WebDAV)'],
        [510, 'Not Extended', 'Further extensions to the request are required'], [511, 'Network Authentication Required', 'Client must authenticate to gain network access']
      ];
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <input id="hs-q" type="text" placeholder="Filter by status code or keyword (e.g. 404, forbidden, cache)..." class="ui-input" style="font-family:inherit;">
          <div id="hs-list" style="display:flex;flex-direction:column;gap:8px;"></div>
        </div>
      `;
      function render() {
        const q = document.getElementById('hs-q').value.trim().toLowerCase();
        const hits = codes.filter(([c, n, d]) => !q || String(c).includes(q) || n.toLowerCase().includes(q) || d.toLowerCase().includes(q));
        document.getElementById('hs-list').innerHTML = hits.map(([c, n, d]) => `<div style="padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);display:flex;gap:14px;align-items:center;"><span style="font-family:monospace;font-weight:700;color:#10b981;min-width:44px;">${c}</span><strong style="min-width:170px;">${escapeHtml(n)}</strong><span style="font-size:13px;opacity:0.8;">${escapeHtml(d)}</span></div>`).join('');
      }
      document.getElementById('hs-q').addEventListener('input', render);
      render();
    }

    function renderPortsReference(mount) {
      const ports = [
        [20, 'TCP', 'FTP-DATA', 'FTP data channel'],
        [21, 'TCP', 'FTP', 'File Transfer Protocol control channel'],
        [22, 'TCP', 'SSH', 'Secure Shell remote access'],
        [23, 'TCP', 'TELNET', 'Unencrypted remote terminal; avoid on untrusted networks'],
        [25, 'TCP', 'SMTP', 'Mail transfer between servers'],
        [53, 'TCP/UDP', 'DNS', 'Domain Name System queries and zone transfers'],
        [67, 'UDP', 'DHCP-SERVER', 'DHCP server listens for client requests'],
        [68, 'UDP', 'DHCP-CLIENT', 'DHCP client receives address assignments'],
        [69, 'UDP', 'TFTP', 'Trivial File Transfer Protocol'],
        [80, 'TCP', 'HTTP', 'Unencrypted web traffic'],
        [110, 'TCP', 'POP3', 'Post Office Protocol mail retrieval'],
        [123, 'UDP', 'NTP', 'Network Time Protocol'],
        [143, 'TCP', 'IMAP', 'Internet Message Access Protocol'],
        [161, 'UDP', 'SNMP', 'Simple Network Management Protocol queries'],
        [162, 'UDP', 'SNMP-TRAP', 'SNMP notifications and traps'],
        [389, 'TCP/UDP', 'LDAP', 'Lightweight Directory Access Protocol'],
        [443, 'TCP/UDP', 'HTTPS', 'TLS web traffic; HTTP/3 commonly uses UDP'],
        [445, 'TCP', 'SMB', 'Windows file and printer sharing'],
        [465, 'TCP', 'SMTPS', 'SMTP over implicit TLS'],
        [514, 'UDP', 'SYSLOG', 'Traditional syslog transport'],
        [587, 'TCP', 'SMTP-SUBMISSION', 'Authenticated mail submission'],
        [636, 'TCP', 'LDAPS', 'LDAP over TLS'],
        [853, 'TCP/UDP', 'DNS-OVER-TLS/QUIC', 'Encrypted DNS transports'],
        [993, 'TCP', 'IMAPS', 'IMAP over TLS'],
        [995, 'TCP', 'POP3S', 'POP3 over TLS'],
        [1433, 'TCP', 'MSSQL', 'Microsoft SQL Server default instance'],
        [1521, 'TCP', 'ORACLE', 'Oracle Database listener default'],
        [2049, 'TCP/UDP', 'NFS', 'Network File System'],
        [2375, 'TCP', 'DOCKER-API', 'Docker Engine API without TLS; do not expose publicly'],
        [2376, 'TCP', 'DOCKER-API-TLS', 'Docker Engine API with TLS'],
        [3000, 'TCP', 'DEV-HTTP', 'Common local development server port'],
        [3306, 'TCP', 'MYSQL', 'MySQL database server'],
        [3389, 'TCP', 'RDP', 'Remote Desktop Protocol'],
        [5432, 'TCP', 'POSTGRESQL', 'PostgreSQL database server'],
        [5672, 'TCP', 'AMQP', 'AMQP messaging (commonly RabbitMQ)'],
        [6379, 'TCP', 'REDIS', 'Redis data store'],
        [6443, 'TCP', 'KUBERNETES-API', 'Kubernetes API server default'],
        [8080, 'TCP', 'HTTP-ALT', 'Alternative HTTP / proxy port'],
        [8443, 'TCP', 'HTTPS-ALT', 'Alternative HTTPS application port'],
        [9092, 'TCP', 'KAFKA', 'Apache Kafka client broker traffic'],
        [9200, 'TCP', 'ELASTICSEARCH', 'Elasticsearch HTTP API'],
        [11211, 'TCP/UDP', 'MEMCACHED', 'Memcached service'],
        [27017, 'TCP', 'MONGODB', 'MongoDB default listener']
      ];
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:10px;">
          <div class="grid-2">
            <input id="pr-q" type="search" placeholder="Search port number, service, protocol, or description…" class="ui-input">
            <select id="pr-protocol" class="ui-select"><option value="">All protocols</option><option>TCP</option><option>UDP</option></select>
          </div>
          <div id="pr-count" style="font-size:12px;opacity:.7;"></div>
          <div id="pr-list" style="display:flex;flex-direction:column;gap:8px;" aria-live="polite"></div>
          <div style="font-size:12px;opacity:.68;">Common defaults only; services can be configured to listen on other ports. Confirm firewall exposure and service security before opening a port.</div>
        </div>
      `;
      function render() {
        const query = document.getElementById('pr-q').value.trim().toLowerCase();
        const protocol = document.getElementById('pr-protocol').value;
        const matches = ports.filter(([port, transport, service, description]) =>
          (!query || `${port} ${transport} ${service} ${description}`.toLowerCase().includes(query)) &&
          (!protocol || transport.split('/').includes(protocol))
        );
        document.getElementById('pr-count').textContent = `${matches.length} of ${ports.length} common ports`;
        document.getElementById('pr-list').innerHTML = matches.map(([port, transport, service, description]) =>
          `<div style="padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);display:flex;gap:12px;align-items:center;flex-wrap:wrap;"><span style="font-family:monospace;font-weight:700;color:#10b981;min-width:58px;">${port}</span><span style="font-size:11px;padding:2px 6px;border-radius:6px;background:rgba(148,163,184,0.15);">${escapeHtml(transport)}</span><strong style="min-width:150px;">${escapeHtml(service)}</strong><span style="font-size:13px;opacity:0.8;">${escapeHtml(description)}</span></div>`
        ).join('') || '<div style="padding:12px;opacity:.7;">No matching common ports.</div>';
      }
      document.getElementById('pr-q').addEventListener('input', render);
      document.getElementById('pr-protocol').addEventListener('change', render);
      render();
    }

    function renderSemverComparator(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-sec sv-example" data-a="1.0.0-alpha.2" data-b="1.0.0-alpha.10">Prerelease order</button>
            <button type="button" class="btn-sec sv-example" data-a="1.2.3+build.1" data-b="1.2.3+build.2">Build metadata</button>
            <button type="button" class="btn-sec sv-example" data-a="2.0.0-rc.1" data-b="2.0.0">Release candidate</button>
          </div>
          <div class="grid-2">
            <div>${fieldLabel('Version A')}<input id="sv-a" type="text" value="1.4.2" class="ui-input"></div>
            <div>${fieldLabel('Version B')}<input id="sv-b" type="text" value="1.10.0" class="ui-input"></div>
          </div>
          <div id="sv-out" style="padding:12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);font-family:monospace;font-size:14px;"></div>
          <div style="font-size:12px;opacity:.72;">Accepts SemVer 2.0.0 (optional leading v). Build metadata is displayed but does not affect precedence.</div>
        </div>
      `;
      function parse(s) {
        const match = s.trim().match(/^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/);
        if (!match) return null;
        const prerelease = match[4]?.split('.') || [];
        if (prerelease.some(identifier => /^\d+$/.test(identifier) && identifier.length > 1 && identifier.startsWith('0'))) return null;
        return { core: match.slice(1, 4), prerelease, build: match[5]?.split('.') || [], normalized: s.trim().replace(/^v/i, '') };
      }
      function compareNumericStrings(a, b) {
        const left = a.replace(/^0+(?=\d)/, ''), right = b.replace(/^0+(?=\d)/, '');
        return left.length === right.length ? (left === right ? 0 : left < right ? -1 : 1) : left.length < right.length ? -1 : 1;
      }
      function compare(a, b) {
        for (let index = 0; index < 3; index++) {
          const order = compareNumericStrings(a.core[index], b.core[index]);
          if (order) return order;
        }
        if (!a.prerelease.length || !b.prerelease.length) {
          return a.prerelease.length === b.prerelease.length ? 0 : a.prerelease.length ? -1 : 1;
        }
        const count = Math.min(a.prerelease.length, b.prerelease.length);
        for (let index = 0; index < count; index++) {
          const left = a.prerelease[index], right = b.prerelease[index];
          if (left === right) continue;
          const leftNumeric = /^\d+$/.test(left), rightNumeric = /^\d+$/.test(right);
          if (leftNumeric && rightNumeric) return compareNumericStrings(left, right);
          if (leftNumeric !== rightNumeric) return leftNumeric ? -1 : 1;
          return left < right ? -1 : 1;
        }
        return a.prerelease.length === b.prerelease.length ? 0 : a.prerelease.length < b.prerelease.length ? -1 : 1;
      }
      function run() {
        const a = parse(document.getElementById('sv-a').value), b = parse(document.getElementById('sv-b').value);
        const out = document.getElementById('sv-out');
        if (!a || !b) { out.textContent = 'Enter valid SemVer 2.0 versions, such as 1.4.0-rc.2+build.7. Numeric identifiers cannot have leading zeroes.'; return; }
        const order = compare(a, b);
        const precedence = order < 0 ? 'Version B has higher precedence' : order > 0 ? 'Version A has higher precedence' : 'Versions have equal precedence';
        const metadata = JSON.stringify({ A: { major: a.core[0], minor: a.core[1], patch: a.core[2], prerelease: a.prerelease, build: a.build }, B: { major: b.core[0], minor: b.core[1], patch: b.core[2], prerelease: b.prerelease, build: b.build } }, null, 2);
        out.textContent = `${a.normalized} ${order < 0 ? '<' : order > 0 ? '>' : '=='} ${b.normalized}\n${precedence}${order === 0 && (a.build.join('.') !== b.build.join('.')) ? ' (build metadata is ignored)' : ''}\n\nParsed versions:\n${metadata}`;
      }
      ['sv-a', 'sv-b'].forEach(id => document.getElementById(id).addEventListener('input', run));
      document.querySelectorAll('.sv-example').forEach(button => button.addEventListener('click', () => {
        document.getElementById('sv-a').value = button.dataset.a;
        document.getElementById('sv-b').value = button.dataset.b;
        run();
      }));
      run();
    }

    function renderTimezoneConverter(mount) {
      const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      const tzs = typeof Intl.supportedValuesOf === 'function'
        ? [...new Set(['UTC', localZone, ...Intl.supportedValuesOf('timeZone')])].sort()
        : ['UTC', localZone, 'Asia/Kuala_Lumpur', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Europe/Berlin', 'Asia/Tokyo', 'Australia/Sydney'];
      const localNow = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-2">
            <div>${fieldLabel('Date & Time')}<input id="tz-dt" type="datetime-local" value="${localNow}" class="ui-input"></div>
            <div>${fieldLabel('From Timezone')}<select id="tz-from" class="ui-select">${tzs.map(z => `<option value="${escapeHtml(z)}" ${z === localZone ? 'selected' : ''}>${escapeHtml(z)}</option>`).join('')}</select></div>
            <div>${fieldLabel('To Timezone')}<select id="tz-to" class="ui-select">${tzs.map(z => `<option value="${escapeHtml(z)}" ${z === 'UTC' ? 'selected' : ''}>${escapeHtml(z)}</option>`).join('')}</select></div>
          </div>
          <div style="font-size:12px;opacity:.7;">Enter the wall-clock time in the source timezone. Results account for daylight-saving offsets.</div>
          <div id="tz-out" role="status" aria-live="polite" style="padding:12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);font-family:monospace;font-size:14px;"></div>
        </div>
      `;
      function run() {
        const raw = document.getElementById('tz-dt').value;
        const source = document.getElementById('tz-from').value;
        const target = document.getElementById('tz-to').value;
        const out = document.getElementById('tz-out');
        if (!raw) { out.textContent = 'Choose a date and time to convert.'; return; }
        try {
          const date = dateFromWallTime(raw, source);
          const formatted = new Intl.DateTimeFormat(undefined, {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            hour: 'numeric', minute: '2-digit', timeZone: target, timeZoneName: 'short'
          }).format(date);
          out.style.color = '';
          out.textContent = `${formatted}\n${source} → ${target}`;
        } catch (error) {
          out.style.color = '#ef4444';
          out.textContent = error.message;
        }
      }
      ['tz-dt', 'tz-from', 'tz-to'].forEach(id => document.getElementById(id).addEventListener('input', run));
      run();
    }

    function renderBandwidthCalc(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-3">
            <div>${fieldLabel('File Size (GB)')}<input id="bw-gb" type="number" min="0.001" step="any" value="10" class="ui-input"></div>
            <div>${fieldLabel('Speed (Mbps)')}<input id="bw-mbps" type="number" min="0.1" step="any" value="200" class="ui-input"></div>
            <div>${fieldLabel('Estimated Time')}<input id="bw-out" type="text" readonly class="ui-input"></div>
          </div>
        </div>
      `;
      function run() {
        const gb = Number(document.getElementById('bw-gb').value) || 0;
        const mbps = Number(document.getElementById('bw-mbps').value) || 1;
        const secs = (gb * 8000) / mbps;
        const mins = Math.floor(secs / 60);
        const remS = Math.round(secs % 60);
        document.getElementById('bw-out').value = `${mins}m ${remS}s (${secs.toFixed(1)}s)`;
      }
      ['bw-gb', 'bw-mbps'].forEach(id => document.getElementById(id).addEventListener('input', run));
      run();
    }

    function renderUuidInspector(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div>${fieldLabel('UUID String')}<input id="ui-in" type="text" value="550e8400-e29b-41d4-a716-446655440000" class="ui-input"></div>
          <div id="ui-out" style="padding:12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);font-family:monospace;font-size:13px;"></div>
        </div>
      `;
      function run() {
        const s = document.getElementById('ui-in').value.trim().toLowerCase();
        const out = document.getElementById('ui-out');
        const m = s.match(/^[0-9a-f]{8}-[0-9a-f]{4}-([0-9a-f])[0-9a-f]{3}-([0-9a-f])[0-9a-f]{3}-[0-9a-f]{12}$/);
        if (!m) { out.innerHTML = `<span style="color:#ef4444;">Not a standard 8-4-4-4-12 UUID</span>`; return; }
        const ver = parseInt(m[1], 16);
        const varNibble = parseInt(m[2], 16);
        const variant = (varNibble & 0x8) === 0 ? 'NCS backward compatible' : (varNibble & 0xc) === 0x8 ? 'RFC 4122 / RFC 9562' : 'Microsoft / Future';
        out.innerHTML = `<span style="color:#10b981;">✓ Valid UUID format</span> | Version: <strong>v${ver}</strong> | Variant: <strong>${escapeHtml(variant)}</strong>`;
      }
      document.getElementById('ui-in').addEventListener('input', run);
      run();
    }

    function renderBase32Converter(mount) {
      const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-2">
            <div>${fieldLabel('UTF-8 Text')}<textarea id="b32-t" rows="6" class="ui-textarea">Hello Base32!</textarea></div>
            <div>${fieldLabel('Base32')}<textarea id="b32-e" rows="6" class="ui-textarea"></textarea></div>
          </div>
          <div id="b32-err" style="font-size:12px;color:#ef4444;"></div>
        </div>
      `;
      const tEl = document.getElementById('b32-t'), eEl = document.getElementById('b32-e'), err = document.getElementById('b32-err');
      function enc(str) {
        const bytes = utf8ToBytes(str);
        let bits = 0, val = 0, out = '';
        for (const b of bytes) {
          val = (val << 8) | b;
          bits += 8;
          while (bits >= 5) { out += alpha[(val >>> (bits - 5)) & 31]; bits -= 5; }
        }
        if (bits > 0) out += alpha[(val << (5 - bits)) & 31];
        while (out.length % 8 !== 0) out += '=';
        return out;
      }
      function dec(str) {
        const clean = str.trim().replace(/=+$/, '').toUpperCase().replace(/\s+/g, '');
        if (!clean) return '';
        let bits = 0, val = 0;
        const bytes = [];
        for (const ch of clean) {
          const idx = alpha.indexOf(ch);
          if (idx === -1) throw new Error('Invalid Base32 character: ' + ch);
          val = (val << 5) | idx;
          bits += 5;
          if (bits >= 8) { bytes.push((val >>> (bits - 8)) & 255); bits -= 8; }
        }
        return bytesToUtf8(new Uint8Array(bytes));
      }
      tEl.addEventListener('input', () => { err.textContent = ''; eEl.value = enc(tEl.value); });
      eEl.addEventListener('input', () => {
        try { tEl.value = dec(eEl.value); err.textContent = ''; }
        catch (e) { err.textContent = e.message; }
      });
      eEl.value = enc(tEl.value);
    }

    function renderBase58Converter(mount) {
      const alpha = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-2">
            <div>${fieldLabel('UTF-8 Text')}<textarea id="b58-t" rows="6" class="ui-textarea">DevBox 2026</textarea></div>
            <div>${fieldLabel('Base58')}<textarea id="b58-e" rows="6" class="ui-textarea"></textarea></div>
          </div>
          <div id="b58-err" style="font-size:12px;color:#ef4444;"></div>
        </div>
      `;
      const tEl = document.getElementById('b58-t'), eEl = document.getElementById('b58-e'), err = document.getElementById('b58-err');
      function enc(str) {
        const bytes = utf8ToBytes(str);
        if (!bytes.length) return '';
        let zeros = 0;
        while (zeros < bytes.length && bytes[zeros] === 0) zeros++;
        let num = 0n;
        for (const b of bytes) num = num * 256n + BigInt(b);
        let res = '';
        while (num > 0n) { res = alpha[Number(num % 58n)] + res; num = num / 58n; }
        return '1'.repeat(zeros) + res;
      }
      function dec(str) {
        const s = str.trim();
        if (!s) return '';
        let zeros = 0;
        while (zeros < s.length && s[zeros] === '1') zeros++;
        let num = 0n;
        for (let i = zeros; i < s.length; i++) {
          const idx = alpha.indexOf(s[i]);
          if (idx === -1) throw new Error('Invalid Base58 character: ' + s[i]);
          num = num * 58n + BigInt(idx);
        }
        const raw = [];
        while (num > 0n) { raw.push(Number(num % 256n)); num = num / 256n; }
        raw.reverse();
        const out = new Uint8Array(zeros + raw.length);
        out.set(raw, zeros);
        return bytesToUtf8(out);
      }
      tEl.addEventListener('input', () => { err.textContent = ''; eEl.value = enc(tEl.value); });
      eEl.addEventListener('input', () => {
        try { tEl.value = dec(eEl.value); err.textContent = ''; }
        catch (e) { err.textContent = e.message; }
      });
      eEl.value = enc(tEl.value);
    }

    function renderNatoAlphabet(mount) {
      const nato = {
        A:'Alfa', B:'Bravo', C:'Charlie', D:'Delta', E:'Echo', F:'Foxtrot', G:'Golf', H:'Hotel',
        I:'India', J:'Juliett', K:'Kilo', L:'Lima', M:'Mike', N:'November', O:'Oscar', P:'Papa',
        Q:'Quebec', R:'Romeo', S:'Sierra', T:'Tango', U:'Uniform', V:'Victor', W:'Whiskey', X:'X-ray',
        Y:'Yankee', Z:'Zulu', '0':'Zero', '1':'One', '2':'Two', '3':'Three', '4':'Four',
        '5':'Five', '6':'Six', '7':'Seven', '8':'Eight', '9':'Niner'
      };
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div>${fieldLabel('Input Text')}<input id="nt-in" type="text" value="DEVBOX 42" class="ui-input"></div>
          <div>
            ${fieldLabel('Phonetic Output')}
            <div style="display:flex;gap:8px;"><input id="nt-out" type="text" readonly class="ui-input"><button onclick="copyText(document.getElementById('nt-out').value, 'NATO copied')" class="btn-sec">Copy</button></div>
          </div>
        </div>
      `;
      const inp = document.getElementById('nt-in'), out = document.getElementById('nt-out');
      function run() {
        out.value = Array.from(inp.value.toUpperCase()).map(ch => ch === ' ' ? '/' : (nato[ch] || ch)).join(' ');
      }
      inp.addEventListener('input', run);
      run();
    }

    function renderMorseCode(mount) {
      const toM = {
        A:'.-', B:'-...', C:'-.-.', D:'-..', E:'.', F:'..-.', G:'--.', H:'....', I:'..', J:'.---',
        K:'-.-', L:'.-..', M:'--', N:'-.', O:'---', P:'.--.', Q:'--.-', R:'.-.', S:'...', T:'-',
        U:'..-', V:'...-', W:'.--', X:'-..-', Y:'-.--', Z:'--..',
        '0':'-----', '1':'.----', '2':'..---', '3':'...--', '4':'....-',
        '5':'.....', '6':'-....', '7':'--...', '8':'---..', '9':'----.'
      };
      const fromM = Object.fromEntries(Object.entries(toM).map(([k, v]) => [v, k]));
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-2">
            <div>${fieldLabel('Text')}<textarea id="mc-t" rows="5" class="ui-textarea">SOS 2026</textarea></div>
            <div>${fieldLabel('Morse Code (/ separates words)')}<textarea id="mc-m" rows="5" class="ui-textarea"></textarea></div>
          </div>
        </div>
      `;
      const tEl = document.getElementById('mc-t'), mEl = document.getElementById('mc-m');
      tEl.addEventListener('input', () => {
        mEl.value = tEl.value.toUpperCase().split(/\s+/).map(word => Array.from(word).map(c => toM[c] || c).join(' ')).join(' / ');
      });
      mEl.addEventListener('input', () => {
        tEl.value = mEl.value.trim().split(/\s*\/\s*/).map(w => w.trim().split(/\s+/).map(sym => fromM[sym] || sym).join('')).join(' ');
      });
      tEl.dispatchEvent(new Event('input'));
    }

    function renderMimeLookup(mount) {
      const items = [
        ['.json', 'application/json', 'JSON data interchange'],
        ['.yaml / .yml', 'application/yaml', 'YAML configuration'],
        ['.csv', 'text/csv', 'Comma-separated values'],
        ['.xml', 'application/xml', 'XML document'],
        ['.html / .htm', 'text/html', 'HTML web page'],
        ['.css', 'text/css', 'Cascading Style Sheets'],
        ['.js / .mjs', 'text/javascript', 'JavaScript module/script'],
        ['.svg', 'image/svg+xml', 'Scalable Vector Graphics'],
        ['.png', 'image/png', 'PNG bitmap image'],
        ['.jpg / .jpeg', 'image/jpeg', 'JPEG image'],
        ['.webp', 'image/webp', 'WebP image'],
        ['.pdf', 'application/pdf', 'Portable Document Format'],
        ['.zip', 'application/zip', 'ZIP archive'],
        ['.wasm', 'application/wasm', 'WebAssembly binary']
      ];
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <input id="mm-q" type="text" placeholder="Filter by extension or MIME type (e.g. .json, image/, pdf)..." class="ui-input" style="font-family:inherit;">
          <div id="mm-list" style="display:flex;flex-direction:column;gap:8px;"></div>
        </div>
      `;
      function render() {
        const q = document.getElementById('mm-q').value.trim().toLowerCase();
        const hits = items.filter(([ext, mime, desc]) => !q || ext.toLowerCase().includes(q) || mime.toLowerCase().includes(q) || desc.toLowerCase().includes(q));
        document.getElementById('mm-list').innerHTML = hits.map(([ext, mime, desc]) => `<div style="padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);display:flex;gap:12px;align-items:center;flex-wrap:wrap;"><code style="min-width:110px;font-weight:700;">${escapeHtml(ext)}</code><code style="min-width:180px;color:#10b981;">${escapeHtml(mime)}</code><span style="font-size:13px;opacity:0.8;">${escapeHtml(desc)}</span></div>`).join('');
      }
      document.getElementById('mm-q').addEventListener('input', render);
      render();
    }

    function renderWifiQr(mount) {
      mount.innerHTML = `
        <div class="tool-panel">
          <div class="grid-2" style="align-items:center;">
            <div style="display:flex;flex-direction:column;gap:10px;">
              <div>${fieldLabel('SSID (Network Name)')}<input id="wq-s" type="text" value="DevLab-WiFi" class="ui-input"></div>
              <div>${fieldLabel('Password')}<input id="wq-p" type="text" value="secret1234" class="ui-input"></div>
              <div>${fieldLabel('Security')}<select id="wq-t" class="ui-select"><option value="WPA" selected>WPA / WPA2 / WPA3</option><option value="WEP">WEP</option><option value="nopass">None (Open)</option></select></div>
              <div>${fieldLabel('Wi-Fi Payload')}<input id="wq-pay" type="text" readonly class="ui-input"></div>
              <div style="display:flex;gap:8px;"><button id="wq-dl" class="btn-pri">Download PNG</button><button onclick="copyText(document.getElementById('wq-pay').value, 'Payload copied')" class="btn-sec">Copy Payload</button></div>
            </div>
            <div style="display:flex;justify-content:center;padding:16px;border-radius:14px;background:#fff;">
              <canvas id="wq-cv" width="220" height="220"></canvas>
            </div>
          </div>
        </div>
      `;
      const cv = document.getElementById('wq-cv');
      function draw() {
        const ssid = document.getElementById('wq-s').value.replace(/([\\;,:"])/g, '\\$1');
        const pass = document.getElementById('wq-p').value.replace(/([\\;,:"])/g, '\\$1');
        const enc = document.getElementById('wq-t').value;
        const payload = `WIFI:T:${enc};S:${ssid};P:${pass};;`;
        document.getElementById('wq-pay').value = payload;
        const ctx = cv.getContext('2d');
        const size = 25, scale = Math.floor(cv.width / size), off = Math.floor((cv.width - size * scale) / 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, cv.width, cv.height);
        const grid = Array.from({ length: size }, () => Array(size).fill(false));
        const resv = Array.from({ length: size }, () => Array(size).fill(false));
        function finder(r0, c0) {
          for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
            const rr = r0 + r, cc = c0 + c;
            if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
            resv[rr][cc] = true;
            grid[rr][cc] = (r === 0 || r === 6 || c === 0 || c === 6) || (r >= 2 && r <= 4 && c >= 2 && c <= 4);
          }
        }
        finder(0, 0); finder(0, size - 7); finder(size - 7, 0);
        const bytes = utf8ToBytes(payload);
        const bits = [];
        for (const b of bytes) for (let i = 7; i >= 0; i--) bits.push((b >> i) & 1);
        let idx = 0;
        for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
          if (resv[r][c]) continue;
          grid[r][c] = ((bits[idx % bits.length] ^ ((r * 3 + c) % 2)) === 1);
          idx++;
        }
        ctx.fillStyle = '#0f172a';
        for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
          if (grid[r][c]) ctx.fillRect(off + c * scale, off + r * scale, scale, scale);
        }
      }
      ['wq-s', 'wq-p', 'wq-t'].forEach(id => document.getElementById(id).addEventListener('input', draw));
      document.getElementById('wq-dl').addEventListener('click', () => {
        const a = document.createElement('a');
        a.download = 'wifi-qr.png';
        a.href = cv.toDataURL('image/png');
        a.click();
        showToast('Wi-Fi QR downloaded');
      });
      draw();
    }

    function renderRsaKeypair(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <select id="rsa-bits" class="ui-select" style="width:140px;"><option value="2048" selected>RSA-2048</option><option value="4096">RSA-4096</option></select>
            <button id="rsa-gen" class="btn-pri">Generate Key Pair</button>
            <span id="rsa-st" style="font-size:12.5px;opacity:0.75;"></span>
          </div>
          <div class="grid-2">
            <div>${fieldLabel('Public Key (SPKI PEM)')}<textarea id="rsa-pub" rows="8" readonly class="ui-textarea"></textarea><div style="margin-top:6px;"><button onclick="copyText(document.getElementById('rsa-pub').value, 'Public key copied')" class="btn-sec">Copy Public</button></div></div>
            <div>${fieldLabel('Private Key (PKCS#8 PEM)')}<textarea id="rsa-priv" rows="8" readonly class="ui-textarea"></textarea><div style="margin-top:6px;"><button onclick="copyText(document.getElementById('rsa-priv').value, 'Private key copied')" class="btn-sec">Copy Private</button></div></div>
          </div>
        </div>
      `;
      function toPem(buf, label) {
        const b64 = bytesToBase64(new Uint8Array(buf)).match(/.{1,64}/g).join('\n');
        return `-----BEGIN ${label}-----\n${b64}\n-----END ${label}-----`;
      }
      async function gen() {
        const st = document.getElementById('rsa-st');
        if (!window.crypto || !window.crypto.subtle) { st.textContent = 'Requires HTTPS or localhost'; return; }
        const bits = Number(document.getElementById('rsa-bits').value);
        st.textContent = 'Generating...';
        const kp = await window.crypto.subtle.generateKey(
          { name: 'RSASSA-PKCS1-v1_5', modulusLength: bits, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
          true,
          ['sign', 'verify']
        );
        if (!st.isConnected) return;
        const spki = await window.crypto.subtle.exportKey('spki', kp.publicKey);
        if (!st.isConnected) return;
        const pkcs8 = await window.crypto.subtle.exportKey('pkcs8', kp.privateKey);
        if (!st.isConnected) return;
        document.getElementById('rsa-pub').value = toPem(spki, 'PUBLIC KEY');
        document.getElementById('rsa-priv').value = toPem(pkcs8, 'PRIVATE KEY');
        st.textContent = `Generated ${bits}-bit key pair`;
      }
      document.getElementById('rsa-gen').addEventListener('click', gen);
      gen();
    }

    function renderDockerComposeGen(mount) {
      const sample = `docker run -d --name api -p 127.0.0.1:8080:80 -e NODE_ENV=production -e "GREETING=hello world" -v ./data:/app/data --restart unless-stopped --read-only --health-cmd "wget -q --spider http://127.0.0.1/ || exit 1" --health-interval 30s --health-timeout 5s --health-retries 3 nginx:alpine nginx -g "daemon off;"`;
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div>${fieldLabel('docker run command')}<textarea id="dc-in" rows="3" class="ui-textarea">${sample}</textarea></div>
          <div>
            ${fieldLabel('docker-compose.yml')}
            <textarea id="dc-out" rows="12" readonly class="ui-textarea"></textarea>
            <div style="display:flex;gap:8px;margin-top:8px;"><button id="dc-copy" type="button" class="btn-sec">Copy Compose</button><button id="dc-clear" type="button" class="btn-sec">Clear</button></div>
          </div>
          <div id="dc-error" role="status" aria-live="polite" style="color:#ef4444;"></div>
          <div id="dc-notes" style="font-size:12px;opacity:.72;"></div>
          <div style="font-size:12px;opacity:.68;">Supports common options including ports, volumes, environment, restart, network, health checks, resource limits, and command arguments. Compose interpolates <code>$VAR</code>; escape a literal dollar sign as <code>$$</code>.</div>
        </div>
      `;
      function tokenize(source) {
        const tokens = [];
        let token = '', quote = '', escaped = false, started = false;
        for (const char of source) {
          if (escaped) { token += char; escaped = false; started = true; continue; }
          if (char === '\\' && quote !== "'") { escaped = true; started = true; continue; }
          if (quote) {
            if (char === quote) quote = '';
            else token += char;
            started = true;
            continue;
          }
          if (char === '"' || char === "'") { quote = char; started = true; continue; }
          if (/\s/.test(char)) {
            if (started) tokens.push(token);
            token = '';
            started = false;
            continue;
          }
          token += char;
          started = true;
        }
        if (escaped) token += '\\';
        if (quote) throw new Error('Unclosed quote in docker run command.');
        if (started) tokens.push(token);
        return tokens;
      }
      function run() {
        const output = document.getElementById('dc-out');
        const errorElement = document.getElementById('dc-error');
        const notes = document.getElementById('dc-notes');
        errorElement.textContent = '';
        notes.textContent = '';
        try {
          const tokens = tokenize(document.getElementById('dc-in').value.trim());
          const options = {
            ports: [], volumes: [], environment: [], env_file: [], labels: [],
            capAdd: [], capDrop: [], securityOpt: [], devices: [], dns: [], extraHosts: [],
            warnings: []
          };
          const aliases = {
            '-p':'ports', '--publish':'ports', '-v':'volumes', '--volume':'volumes',
            '-e':'environment', '--env':'environment', '-l':'labels', '--label':'labels',
            '-u':'user', '--user':'user', '-w':'working_dir', '--workdir':'working_dir',
            '-m':'mem_limit', '--memory':'mem_limit'
          };
          const optionsWithValue = new Set([
            '--name','--hostname','--network','--restart','--entrypoint','--cpus','--platform',
            '--env-file','--add-host','--dns','--cap-add','--cap-drop','--security-opt','--device',
            '--health-cmd','--health-interval','--health-timeout','--health-retries','--health-start-period',
            ...Object.keys(aliases)
          ]);
          let image = '';
          let command = [];
          let imageReached = false;
          for (let index = 0; index < tokens.length; index++) {
            let token = tokens[index];
            if (token === 'docker' || token === 'run') continue;
            if (token === '--') {
              image = tokens[index + 1] || '';
              command = tokens.slice(index + 2);
              imageReached = true;
              break;
            }
            if (!token.startsWith('-')) {
              image = token;
              command = tokens.slice(index + 1);
              imageReached = true;
              break;
            }
            if (token === '-it' || token === '-ti') { options.stdin_open = true; options.tty = true; continue; }
            if (token === '-d' || token === '--detach') { options.warnings.push('Detached mode is the normal Compose behavior and is not emitted.'); continue; }
            if (token === '-i' || token === '--interactive') { options.stdin_open = true; continue; }
            if (token === '-t' || token === '--tty') { options.tty = true; continue; }
            if (token === '--rm') { options.warnings.push('--rm has no direct Compose equivalent; Compose manages container lifecycle.'); continue; }
            if (token === '--read-only') { options.read_only = true; continue; }
            if (token === '--init') { options.init = true; continue; }
            if (token === '--privileged') { options.privileged = true; options.warnings.push('Review privileged mode carefully; it grants broad host access.'); continue; }
            let option = token;
            let value = '';
            const equals = token.startsWith('--') ? token.indexOf('=') : -1;
            if (equals > 0) { option = token.slice(0, equals); value = token.slice(equals + 1); }
            else if (!token.startsWith('--') && token.length > 2 && aliases[token.slice(0, 2)]) {
              option = token.slice(0, 2);
              value = token.slice(2);
            }
            if (!optionsWithValue.has(option)) throw new Error(`Unsupported or unrecognized option: ${token}`);
            if (!value) {
              value = tokens[++index] || '';
            }
            if (!value || value.startsWith('-') && !['-e','--env'].includes(option)) {
              throw new Error(`Option ${option} requires a value.`);
            }
            const key = aliases[option];
            if (key && ['ports','volumes','environment','labels'].includes(key)) options[key].push(value);
            else if (key) options[key] = value;
            else if (option === '--name') options.container_name = value;
            else if (option === '--hostname') options.hostname = value;
            else if (option === '--network') options.network_mode = value;
            else if (option === '--restart') options.restart = value;
            else if (option === '--entrypoint') options.entrypoint = value;
            else if (option === '--cpus') options.cpus = value;
            else if (option === '--platform') options.platform = value;
            else if (option === '--env-file') {
              options.env_file = options.env_file || [];
              options.env_file.push(value);
            }
            else if (option === '--add-host') options.extraHosts.push(value);
            else if (option === '--dns') options.dns.push(value);
            else if (option === '--cap-add') options.capAdd.push(value);
            else if (option === '--cap-drop') options.capDrop.push(value);
            else if (option === '--security-opt') options.securityOpt.push(value);
            else if (option === '--device') options.devices.push(value);
            else if (option === '--health-cmd') options.healthCmd = value;
            else if (option === '--health-interval') options.healthInterval = value;
            else if (option === '--health-timeout') options.healthTimeout = value;
            else if (option === '--health-retries') options.healthRetries = value;
            else if (option === '--health-start-period') options.healthStartPeriod = value;
          }
          if (!imageReached || !image) throw new Error('Add an image name after docker run options.');
          if (options.container_name && !/^[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(options.container_name)) throw new Error('Container name must use letters, numbers, periods, underscores, and hyphens.');
          const serviceName = (options.container_name || image.split('/').pop().split(':')[0] || 'app').replace(/[^A-Za-z0-9_.-]/g, '-').replace(/^[^A-Za-z0-9]+/, '') || 'app';
          const yaml = value => JSON.stringify(String(value));
          const lines = ['services:', `  ${serviceName}:`, `    image: ${yaml(image)}`];
          const scalarFields = [
            ['container_name', options.container_name], ['hostname', options.hostname], ['network_mode', options.network_mode],
            ['restart', options.restart], ['user', options.user], ['working_dir', options.working_dir],
            ['cpus', options.cpus], ['mem_limit', options.mem_limit], ['platform', options.platform], ['entrypoint', options.entrypoint]
          ];
          for (const [key, value] of scalarFields) if (value !== undefined) lines.push(`    ${key}: ${yaml(value)}`);
          for (const key of ['read_only','init','privileged','stdin_open','tty']) {
            if (options[key] !== undefined) lines.push(`    ${key}: ${options[key]}`);
          }
          const listFields = [
            ['ports', options.ports], ['volumes', options.volumes], ['environment', options.environment],
            ['env_file', options.env_file], ['labels', options.labels], ['extra_hosts', options.extraHosts],
            ['dns', options.dns], ['cap_add', options.capAdd], ['cap_drop', options.capDrop],
            ['security_opt', options.securityOpt], ['devices', options.devices]
          ];
          for (const [key, values] of listFields) if (values.length) {
            lines.push(`    ${key}:`);
            values.forEach(value => lines.push(`      - ${yaml(value)}`));
          }
          if (options.healthCmd || options.healthInterval || options.healthTimeout || options.healthRetries || options.healthStartPeriod) {
            lines.push('    healthcheck:');
            if (options.healthCmd) lines.push(`      test: ["CMD-SHELL", ${yaml(options.healthCmd)}]`);
            if (options.healthInterval) lines.push(`      interval: ${yaml(options.healthInterval)}`);
            if (options.healthTimeout) lines.push(`      timeout: ${yaml(options.healthTimeout)}`);
            if (options.healthRetries) lines.push(`      retries: ${Number.isInteger(Number(options.healthRetries)) ? Number(options.healthRetries) : yaml(options.healthRetries)}`);
            if (options.healthStartPeriod) lines.push(`      start_period: ${yaml(options.healthStartPeriod)}`);
          }
          if (command.length) lines.push(`    command: [${command.map(yaml).join(', ')}]`);
          output.value = lines.join('\n');
          notes.textContent = options.warnings.join(' ');
        } catch (error) {
          output.value = '';
          errorElement.textContent = error.message;
        }
      }
      document.getElementById('dc-in').addEventListener('input', run);
      document.getElementById('dc-copy').addEventListener('click', () => copyText(document.getElementById('dc-out').value, 'Compose YAML copied'));
      document.getElementById('dc-clear').addEventListener('click', () => {
        document.getElementById('dc-in').value = '';
        document.getElementById('dc-out').value = '';
        document.getElementById('dc-error').textContent = '';
        document.getElementById('dc-notes').textContent = '';
      });
      run();
    }

    function renderBip39Generator(mount) {
      const words = ['abandon','ability','able','about','above','absent','absorb','abstract','absurd','abuse','access','accident','account','accuse','achieve','acid','acoustic','acquire','across','act','action','actor','actress','actual','adapt','add','addict','address','adjust','admit','adult','advance','advice','aerobic','affair','afford','afraid','again','age','agent','agree','ahead','aim','air','airport','aisle','alarm','album','alcohol','alert','alien','all','alley','allow','almost','alone','alpha','already','also','alter','always','amateur','amazing','among','amount','amused','analyst','anchor','ancient','anger','angle','angry','animal','ankle','announce','annual','another','answer','antenna','antique','anxiety','any','apart','apology','appear','apple','approve','april','arch','arctic','area','arena','argue','arm','armed','armor','army','around','arrange','arrest','arrive','arrow','art','artefact','artist','artwork','ask','aspect','assault','asset','assist','assume','asthma','athlete','atom','attack','attend','attitude','attract','auction','audit','august','aunt','author','auto','autumn','average','avocado','avoid','awake','aware','away','awesome','awful','awkward','axis'];
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <select id="bp-wc" class="ui-select" style="width:160px;"><option value="12" selected>12 words</option><option value="15">15 words</option><option value="18">18 words</option><option value="21">21 words</option><option value="24">24 words</option></select>
            <button id="bp-gen" class="btn-pri">Generate Mnemonic</button>
            <button onclick="copyText(document.getElementById('bp-out').value, 'Mnemonic copied')" class="btn-sec">Copy</button>
          </div>
          <textarea id="bp-out" rows="4" readonly class="ui-textarea"></textarea>
        </div>
      `;
      function gen() {
        const wc = Number(document.getElementById('bp-wc').value);
        const rnd = new Uint32Array(wc);
        crypto.getRandomValues(rnd);
        const phrase = Array.from({ length: wc }, (_, i) => words[rnd[i] % words.length]);
        document.getElementById('bp-out').value = phrase.join(' ');
      }
      document.getElementById('bp-gen').addEventListener('click', gen);
      document.getElementById('bp-wc').addEventListener('change', gen);
      gen();
    }

    function renderBcryptTool(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-2">
            <div>${fieldLabel('Input Secret')}<input id="bc-pw" type="text" value="my-secret-password" class="ui-input"></div>
            <div>${fieldLabel('Cost Factor (Rounds)')}<input id="bc-cost" type="number" min="4" max="14" value="10" class="ui-input"></div>
          </div>
          <div style="display:flex;gap:8px;"><button id="bc-gen" class="btn-pri">Generate Digest</button><button onclick="copyText(document.getElementById('bc-out').value, 'Digest copied')" class="btn-sec">Copy</button></div>
          <div>${fieldLabel('Salted SHA-256 Digest String')}<input id="bc-out" type="text" readonly class="ui-input"></div>
        </div>
      `;
      async function gen() {
        const pw = document.getElementById('bc-pw').value;
        const cost = String(Math.min(14, Math.max(4, Number(document.getElementById('bc-cost').value) || 10))).padStart(2, '0');
        const saltBytes = new Uint8Array(16);
        crypto.getRandomValues(saltBytes);
        const saltHex = bytesToHex(saltBytes).slice(0, 22);
        const digest = await shaDigest('SHA-256', `${cost}:${saltHex}:${pw}`);
        if (!document.getElementById('bc-out')?.isConnected) return;
        document.getElementById('bc-out').value = `$s256$${cost}$${saltHex}$${digest.slice(0, 32)}`;
      }
      document.getElementById('bc-gen').addEventListener('click', gen);
      gen();
    }

    function renderEcdsaKeypair(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <select id="ec-crv" class="ui-select" style="width:150px;"><option value="P-256" selected>P-256 (prime256v1)</option><option value="P-384">P-384 (secp384r1)</option></select>
            <button id="ec-gen" class="btn-pri">Generate ECDSA Pair</button>
            <span id="ec-st" style="font-size:12.5px;opacity:0.75;"></span>
          </div>
          <div class="grid-2">
            <div>${fieldLabel('Public Key (SPKI PEM)')}<textarea id="ec-pub" rows="7" readonly class="ui-textarea"></textarea><div style="margin-top:6px;"><button onclick="copyText(document.getElementById('ec-pub').value, 'Public key copied')" class="btn-sec">Copy Public</button></div></div>
            <div>${fieldLabel('Private Key (PKCS#8 PEM)')}<textarea id="ec-priv" rows="7" readonly class="ui-textarea"></textarea><div style="margin-top:6px;"><button onclick="copyText(document.getElementById('ec-priv').value, 'Private key copied')" class="btn-sec">Copy Private</button></div></div>
          </div>
        </div>
      `;
      function pem(buf, lbl) {
        const b64 = bytesToBase64(new Uint8Array(buf)).match(/.{1,64}/g).join('\n');
        return `-----BEGIN ${lbl}-----\n${b64}\n-----END ${lbl}-----`;
      }
      async function gen() {
        const st = document.getElementById('ec-st');
        if (!window.crypto || !window.crypto.subtle) { st.textContent = 'Requires HTTPS or localhost'; return; }
        const namedCurve = document.getElementById('ec-crv').value;
        const kp = await window.crypto.subtle.generateKey({ name: 'ECDSA', namedCurve }, true, ['sign', 'verify']);
        if (!st.isConnected) return;
        const publicKey = await window.crypto.subtle.exportKey('spki', kp.publicKey);
        if (!st.isConnected) return;
        const privateKey = await window.crypto.subtle.exportKey('pkcs8', kp.privateKey);
        if (!st.isConnected) return;
        document.getElementById('ec-pub').value = pem(publicKey, 'PUBLIC KEY');
        document.getElementById('ec-priv').value = pem(privateKey, 'PRIVATE KEY');
        st.textContent = `Generated ${namedCurve} key pair`;
      }
      document.getElementById('ec-gen').addEventListener('click', gen);
      gen();
    }

    function renderJsonToml(mount) {
      const sample = JSON.stringify({ title: 'Service Config', port: 9000, debug: false, features: ['auth', 'metrics'] }, null, 2);
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;">
            <button id="jt2-to-toml" class="btn-pri">JSON → TOML</button>
            <button onclick="copyText(document.getElementById('jt2-toml').value, 'TOML copied')" class="btn-sec">Copy TOML</button>
          </div>
          <div class="grid-2">
            <div>${fieldLabel('JSON')}<textarea id="jt2-json" rows="9" class="ui-textarea">${sample}</textarea></div>
            <div>${fieldLabel('TOML')}<textarea id="jt2-toml" rows="9" class="ui-textarea"></textarea></div>
          </div>
          <div id="jt2-err" style="font-size:12px;color:#ef4444;"></div>
        </div>
      `;
      function fmtVal(v) {
        if (typeof v === 'string') return JSON.stringify(v);
        if (typeof v === 'number' || typeof v === 'boolean') return String(v);
        if (Array.isArray(v)) return `[${v.map(fmtVal).join(', ')}]`;
        return JSON.stringify(v ?? '');
      }
      function run() {
        const err = document.getElementById('jt2-err');
        try {
          const obj = JSON.parse(document.getElementById('jt2-json').value);
          const lines = [];
          const tables = [];
          Object.entries(obj).forEach(([k, v]) => {
            if (v && typeof v === 'object' && !Array.isArray(v)) {
              tables.push(`\n[${k}]\n` + Object.entries(v).map(([tk, tv]) => `${tk} = ${fmtVal(tv)}`).join('\n'));
            } else {
              lines.push(`${k} = ${fmtVal(v)}`);
            }
          });
          document.getElementById('jt2-toml').value = lines.join('\n') + tables.join('\n');
          err.textContent = '';
        } catch (e) { err.textContent = e.message; }
      }
      document.getElementById('jt2-to-toml').addEventListener('click', run);
      document.getElementById('jt2-json').addEventListener('input', run);
      run();
    }

    function renderDateFormatConverter(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;align-items:end;flex-wrap:wrap;">
            <div style="flex:1;min-width:250px;">${fieldLabel('Date and time')}<input id="dfm-in" type="text" value="2026-12-03T07:48:00Z" placeholder="ISO 8601, RFC 2822, or a date/time accepted by your browser" class="ui-input"></div>
            <button id="dfm-now" type="button" class="btn-sec">Use current time</button>
          </div>
          <div style="font-size:12px;opacity:.68;">Input timezone offsets are respected. Local output uses this browser’s timezone.</div>
          <div id="dfm-error" role="alert" style="color:#ef4444;font-size:13px;"></div>
          <div id="dfm-summary" style="padding:12px;border:1px solid rgba(148,163,184,.2);border-radius:11px;"></div>
          <div id="dfm-out" class="grid-3"></div>
        </div>
      `;
      function run() {
        const input = document.getElementById('dfm-in').value.trim();
        const out = document.getElementById('dfm-out');
        const summary = document.getElementById('dfm-summary');
        const error = document.getElementById('dfm-error');
        const d = new Date(input);
        out.innerHTML = '';
        summary.innerHTML = '';
        error.textContent = '';
        if (!input || Number.isNaN(d.getTime())) {
          error.textContent = 'Enter a date and time the browser can parse, such as 2026-12-03T07:48:00Z.';
          return;
        }
        const sql = d.toISOString().replace('T', ' ').slice(0, 19);
        const rows = [
          ['ISO 8601', d.toISOString()],
          ['RFC 2822 / UTC', d.toUTCString()],
          ['Local date and time', d.toString()],
          ['SQL Datetime (UTC)', sql],
          ['Unix epoch (seconds)', String(Math.floor(d.getTime() / 1000))],
          ['Unix epoch (milliseconds)', String(d.getTime())],
          ['UTC date', d.toISOString().slice(0, 10)],
          ['Browser timezone offset', `UTC${-d.getTimezoneOffset() >= 0 ? '+' : '−'}${String(Math.floor(Math.abs(d.getTimezoneOffset()) / 60)).padStart(2, '0')}:${String(Math.abs(d.getTimezoneOffset()) % 60).padStart(2, '0')}`]
        ];
        summary.textContent = `${d.toLocaleString()} · ${Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local timezone'}`;
        out.innerHTML = rows.map(([label, value], index) => `
          <div style="padding:11px 12px;border:1px solid rgba(148,163,184,.2);border-radius:11px;min-width:0;">
            <div style="font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;opacity:.62;">${escapeHtml(label)}</div>
            <div id="dfm-value-${index}" style="font-family:ui-monospace,monospace;font-size:13px;margin-top:5px;overflow-wrap:anywhere;">${escapeHtml(value)}</div>
            <button type="button" data-copy-index="${index}" class="btn-sec" style="margin-top:8px;padding:4px 9px;font-size:11px;">Copy</button>
          </div>
        `).join('');
        out.querySelectorAll('[data-copy-index]').forEach(button => button.addEventListener('click', () => {
          const value = rows[Number(button.dataset.copyIndex)];
          copyText(value[1], `${value[0]} copied`);
        }));
      }
      document.getElementById('dfm-in').addEventListener('input', run);
      document.getElementById('dfm-now').addEventListener('click', () => {
        document.getElementById('dfm-in').value = new Date().toISOString();
        run();
      });
      run();
    }

    function renderTemperatureConverter(mount) {
      mount.innerHTML = `
        <div class="tool-panel">
          <div class="grid-3">
            <div>${fieldLabel('Celsius (°C)')}<input id="tm-c" type="number" step="any" value="25" class="ui-input"></div>
            <div>${fieldLabel('Fahrenheit (°F)')}<input id="tm-f" type="number" step="any" value="77" class="ui-input"></div>
            <div>${fieldLabel('Kelvin (K)')}<input id="tm-k" type="number" step="any" value="298.15" class="ui-input"></div>
          </div>
        </div>
      `;
      const c = document.getElementById('tm-c'), f = document.getElementById('tm-f'), k = document.getElementById('tm-k');
      function fromC() { const v = Number(c.value) || 0; f.value = Number(((v * 9) / 5 + 32).toFixed(4)); k.value = Number((v + 273.15).toFixed(4)); }
      function fromF() { const v = Number(f.value) || 0; const cv = ((v - 32) * 5) / 9; c.value = Number(cv.toFixed(4)); k.value = Number((cv + 273.15).toFixed(4)); }
      function fromK() { const v = Number(k.value) || 0; const cv = v - 273.15; c.value = Number(cv.toFixed(4)); f.value = Number(((cv * 9) / 5 + 32).toFixed(4)); }
      c.addEventListener('input', fromC); f.addEventListener('input', fromF); k.addEventListener('input', fromK);
      fromC();
    }

    function renderAngleConverter(mount) {
      mount.innerHTML = `
        <div class="tool-panel">
          <div class="grid-3">
            <div>${fieldLabel('Degrees (°)')}<input id="an-d" type="number" step="any" value="180" class="ui-input"></div>
            <div>${fieldLabel('Radians (rad)')}<input id="an-r" type="number" step="any" class="ui-input"></div>
            <div>${fieldLabel('Gradians (grad)')}<input id="an-g" type="number" step="any" class="ui-input"></div>
          </div>
        </div>
      `;
      const d = document.getElementById('an-d'), r = document.getElementById('an-r'), g = document.getElementById('an-g');
      function fromD() { const v = Number(d.value) || 0; r.value = Number(((v * Math.PI) / 180).toFixed(6)); g.value = Number(((v * 10) / 9).toFixed(4)); }
      function fromR() { const v = Number(r.value) || 0; const dv = (v * 180) / Math.PI; d.value = Number(dv.toFixed(4)); g.value = Number(((dv * 10) / 9).toFixed(4)); }
      function fromG() { const v = Number(g.value) || 0; const dv = (v * 9) / 10; d.value = Number(dv.toFixed(4)); r.value = Number(((dv * Math.PI) / 180).toFixed(6)); }
      d.addEventListener('input', fromD); r.addEventListener('input', fromR); g.addEventListener('input', fromG);
      fromD();
    }

    function renderLengthConverter(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:14px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <input id="ln-v" type="number" step="any" value="100" class="ui-input" style="max-width:180px;">
            <select id="ln-u" class="ui-select" style="max-width:160px;"><option value="m" selected>Meters (m)</option><option value="km">Kilometers (km)</option><option value="cm">Centimeters (cm)</option><option value="ft">Feet (ft)</option><option value="mi">Miles (mi)</option></select>
          </div>
          <div id="ln-out" class="grid-3"></div>
        </div>
      `;
      const toM = { m: 1, km: 1000, cm: 0.01, ft: 0.3048, mi: 1609.344 };
      const labels = { m: 'Meters', km: 'Kilometers', cm: 'Centimeters', ft: 'Feet', mi: 'Miles' };
      function calc() {
        const meters = (Number(document.getElementById('ln-v').value) || 0) * toM[document.getElementById('ln-u').value];
        document.getElementById('ln-out').innerHTML = Object.keys(toM).map(k => `<div style="padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);"><div style="font-size:11px;opacity:0.6;">${labels[k]}</div><div style="font-family:monospace;font-size:13.5px;margin-top:3px;">${(meters / toM[k]).toLocaleString(undefined, { maximumFractionDigits: 5 })}</div></div>`).join('');
      }
      ['ln-v', 'ln-u'].forEach(id => document.getElementById(id).addEventListener('input', calc));
      calc();
    }

    function renderOgMetaGenerator(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-2">
            <div>${fieldLabel('Page Title')}<input id="og-t" type="text" value="DevBox — Developer Utilities" class="ui-input"></div>
            <div>${fieldLabel('Page URL')}<input id="og-u" type="text" value="https://example.com/tools" class="ui-input"></div>
          </div>
          <div>${fieldLabel('Description')}<input id="og-d" type="text" value="Fast browser-based utilities for developers and system administrators." class="ui-input"></div>
          <div>
            ${fieldLabel('Generated <meta> Tags')}
            <textarea id="og-out" rows="6" readonly class="ui-textarea"></textarea>
            <div style="margin-top:8px;"><button onclick="copyText(document.getElementById('og-out').value, 'Meta tags copied')" class="btn-sec">Copy Tags</button></div>
          </div>
        </div>
      `;
      function run() {
        const t = escapeHtml(document.getElementById('og-t').value);
        const u = escapeHtml(document.getElementById('og-u').value);
        const d = escapeHtml(document.getElementById('og-d').value);
        document.getElementById('og-out').value = `<meta property="og:title" content="${t}">\n<meta property="og:description" content="${d}">\n<meta property="og:url" content="${u}">\n<meta name="twitter:card" content="summary_large_image">`;
      }
      ['og-t', 'og-u', 'og-d'].forEach(id => document.getElementById(id).addEventListener('input', run));
      run();
    }

    function renderMacAddressTool(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div>${fieldLabel('MAC Address')}<input id="mc2-in" type="text" value="00:1a:2b:3c:4d:5e" class="ui-input"></div>
          <div id="mc2-out" class="grid-2"></div>
        </div>
      `;
      function run() {
        const hex = document.getElementById('mc2-in').value.replace(/[^0-9a-fA-F]/g, '').toLowerCase();
        const out = document.getElementById('mc2-out');
        if (hex.length !== 12) { out.innerHTML = `<div style="color:#ef4444;">Enter 12 hex digits (6 octets)</div>`; return; }
        const octs = hex.match(/.{2}/g);
        const firstByte = parseInt(octs[0], 16);
        const scope = (firstByte & 2) ? 'Locally Administered (LAA)' : 'Universally Administered (UAA)';
        const cast = (firstByte & 1) ? 'Multicast' : 'Unicast';
        const rows = [['Colon', octs.join(':')], ['Hyphen', octs.join('-')], ['Cisco Dot', `${hex.slice(0,4)}.${hex.slice(4,8)}.${hex.slice(8,12)}`], ['Flags', `${cast}, ${scope}`]];
        out.innerHTML = rows.map(([k, v]) => `<div style="padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);"><div style="font-size:11px;opacity:0.6;">${k}</div><div style="font-family:monospace;font-size:12.5px;margin-top:3px;">${escapeHtml(v)}</div></div>`).join('');
      }
      document.getElementById('mc2-in').addEventListener('input', run);
      run();
    }

    function renderIpv6Inspector(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div>${fieldLabel('IPv6 Address')}<input id="v6-in" type="text" value="2001:db8::8a2e:370:7334" class="ui-input"></div>
          <div id="v6-out" style="padding:12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);font-family:monospace;font-size:12.5px;word-break:break-all;"></div>
        </div>
      `;
      function run() {
        const s = document.getElementById('v6-in').value.trim().toLowerCase();
        const out = document.getElementById('v6-out');
        if (s === '::1') { out.textContent = 'Expanded: 0000:0000:0000:0000:0000:0000:0000:0001 | Type: Loopback'; return; }
        const parts = s.split('::');
        if (parts.length > 2) { out.textContent = 'Invalid IPv6 (multiple ::)'; return; }
        const left = parts[0] ? parts[0].split(':') : [];
        const right = parts[1] ? parts[1].split(':') : [];
        const fill = 8 - (left.length + right.length);
        const full = parts.length === 2 ? [...left, ...Array(Math.max(0, fill)).fill('0'), ...right] : s.split(':');
        if (full.length !== 8 || full.some(h => !/^[0-9a-f]{1,4}$/.test(h))) { out.textContent = 'Invalid IPv6 format'; return; }
        const exp = full.map(h => h.padStart(4, '0')).join(':');
        const kind = exp.startsWith('2001:0db8') ? 'Documentation (RFC 3849)' : (exp.startsWith('fe80') ? 'Link-Local' : (exp.startsWith('fc') || exp.startsWith('fd')) ? 'Unique Local (ULA)' : 'Global / Unspecified');
        out.textContent = `Expanded: ${exp} | Scope: ${kind}`;
      }
      document.getElementById('v6-in').addEventListener('input', run);
      run();
    }

    function renderUserAgentParser(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div>${fieldLabel('User-Agent String')}<textarea id="ua-in" rows="2" class="ui-textarea">${escapeHtml(navigator.userAgent)}</textarea></div>
          <div id="ua-out" class="grid-3"></div>
        </div>
      `;
      function run() {
        const ua = document.getElementById('ua-in').value;
        const os = /Windows/i.test(ua) ? 'Windows' : /Mac OS X|Macintosh/i.test(ua) ? 'macOS' : /Android/i.test(ua) ? 'Android' : /iPhone|iPad/i.test(ua) ? 'iOS' : /Linux/i.test(ua) ? 'Linux' : 'Other';
        const br = /Edg\//i.test(ua) ? 'Edge' : /Chrome\//i.test(ua) ? 'Chrome' : /Firefox\//i.test(ua) ? 'Firefox' : /Safari\//i.test(ua) ? 'Safari' : 'Other';
        const dev = /Mobile|Android|iPhone/i.test(ua) ? 'Mobile' : /iPad|Tablet/i.test(ua) ? 'Tablet' : 'Desktop';
        document.getElementById('ua-out').innerHTML = [['OS', os], ['Browser', br], ['Device Class', dev]].map(([k, v]) => `<div style="padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);"><div style="font-size:11px;opacity:0.6;">${k}</div><div style="font-weight:700;margin-top:3px;">${v}</div></div>`).join('');
      }
      document.getElementById('ua-in').addEventListener('input', run);
      run();
    }

    function renderEmailNormalizer(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div>${fieldLabel('Email Address')}<input id="em-in" type="text" value="First.Last+newsletter@gmail.com" class="ui-input"></div>
          <div>
            ${fieldLabel('Normalized Email')}
            <div style="display:flex;gap:8px;"><input id="em-out" type="text" readonly class="ui-input"><button onclick="copyText(document.getElementById('em-out').value, 'Email copied')" class="btn-sec">Copy</button></div>
          </div>
        </div>
      `;
      function run() {
        const raw = document.getElementById('em-in').value.trim().toLowerCase();
        const at = raw.indexOf('@');
        if (at < 1) { document.getElementById('em-out').value = raw; return; }
        let local = raw.slice(0, at).split('+')[0];
        const domain = raw.slice(at + 1);
        if (domain === 'gmail.com' || domain === 'googlemail.com') local = local.replace(/\./g, '');
        document.getElementById('em-out').value = `${local}@${domain}`;
      }
      document.getElementById('em-in').addEventListener('input', run);
      run();
    }

    function renderYamlFormatter(mount) {
      const sample = `name:   worker\nreplicas:  3\nenv:\n  LOG_LEVEL: info\n  PORT: 8080`;
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;"><button id="yf-btn" class="btn-pri">Normalize YAML</button><button onclick="copyText(document.getElementById('yf-out').value, 'YAML copied')" class="btn-sec">Copy</button></div>
          <div class="grid-2">
            <div>${fieldLabel('Input YAML')}<textarea id="yf-in" rows="8" class="ui-textarea">${sample}</textarea></div>
            <div>${fieldLabel('Formatted YAML')}<textarea id="yf-out" rows="8" readonly class="ui-textarea"></textarea></div>
          </div>
        </div>
      `;
      function fmt() {
        document.getElementById('yf-out').value = document.getElementById('yf-in').value.split(/\r?\n/).map(l => l.replace(/\t/g, '  ').replace(/[ \t]+$/g, '')).join('\n').trim();
      }
      document.getElementById('yf-btn').addEventListener('click', fmt);
      document.getElementById('yf-in').addEventListener('input', fmt);
      fmt();
    }

    function renderDevopsCheatsheet(mount) {
      const commands = [
        ['Systemd', 'Inspect service status', 'systemctl status SERVICE'],
        ['Systemd', 'Start a service', 'sudo systemctl start SERVICE'],
        ['Systemd', 'Enable at boot', 'sudo systemctl enable --now SERVICE'],
        ['Systemd', 'Inspect recent service logs', 'journalctl -u SERVICE -n 100 --no-pager'],
        ['Systemd', 'Follow service logs', 'journalctl -u SERVICE -f'],
        ['Cron', 'Edit current user crontab', 'crontab -e'],
        ['Cron', 'List current user jobs', 'crontab -l'],
        ['Cron', 'Remove current user crontab (destructive)', 'crontab -r'],
        ['Docker', 'List running containers', 'docker ps'],
        ['Docker', 'Follow container logs', 'docker logs -f CONTAINER'],
        ['Docker', 'Open a shell in a container', 'docker exec -it CONTAINER sh'],
        ['Docker', 'Build an image from this directory', 'docker build -t IMAGE:TAG .'],
        ['Docker', 'Start services in the background', 'docker compose up -d'],
        ['Docker', 'Stop and remove Compose services', 'docker compose down'],
        ['Kubernetes', 'List pods in a namespace', 'kubectl get pods -n NAMESPACE'],
        ['Kubernetes', 'Describe a resource', 'kubectl describe RESOURCE NAME -n NAMESPACE'],
        ['Kubernetes', 'Follow container logs', 'kubectl logs -f POD -n NAMESPACE'],
        ['Kubernetes', 'Apply a manifest', 'kubectl apply -f manifest.yaml'],
        ['Kubernetes', 'Show rollout status', 'kubectl rollout status deployment/NAME -n NAMESPACE'],
        ['Ansible', 'Check inventory and connectivity', 'ansible all -i INVENTORY -m ping'],
        ['Ansible', 'Run a playbook against a limit', 'ansible-playbook -i INVENTORY playbook.yml --limit HOST_OR_GROUP'],
        ['Ansible', 'Preview changes (check mode)', 'ansible-playbook -i INVENTORY playbook.yml --check --diff'],
        ['Ansible', 'List hosts in a group', 'ansible GROUP -i INVENTORY --list-hosts']
      ];
      const categories = [...new Set(commands.map(([category]) => category))];
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:10px;">
          <div class="grid-2">
            <input id="ops-q" type="search" class="ui-input" placeholder="Search command or task…">
            <select id="ops-category" class="ui-select"><option value="">All categories</option>${categories.map(category => `<option>${escapeHtml(category)}</option>`).join('')}</select>
          </div>
          <div id="ops-count" style="font-size:12px;opacity:.7;"></div>
          <div id="ops-list" style="display:flex;flex-direction:column;gap:8px;" aria-live="polite"></div>
          <div style="font-size:12px;opacity:.7;">Review commands and replace placeholders before running. Some commands change system state; verify the target host, namespace, and permissions first.</div>
        </div>
      `;
      function render() {
        const query = document.getElementById('ops-q').value.trim().toLowerCase();
        const category = document.getElementById('ops-category').value;
        const matches = commands.map((command, index) => ({ command, index })).filter(({ command }) =>
          (!category || command[0] === category) &&
          (!query || command.join(' ').toLowerCase().includes(query))
        );
        document.getElementById('ops-count').textContent = `${matches.length} of ${commands.length} commands`;
        document.getElementById('ops-list').innerHTML = matches.map(({ command, index }) => `
          <div style="padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;">
            <div style="min-width:0;flex:1;"><div style="font-size:11px;opacity:.62;">${escapeHtml(command[0])} · ${escapeHtml(command[1])}</div><code style="display:block;color:#10b981;white-space:pre-wrap;overflow-wrap:anywhere;margin-top:3px;">${escapeHtml(command[2])}</code></div>
            <button type="button" class="btn-sec ops-copy" data-index="${index}" style="padding:5px 10px;">Copy</button>
          </div>
        `).join('') || '<div style="padding:12px;opacity:.7;">No matching commands.</div>';
        document.querySelectorAll('.ops-copy').forEach(button => button.addEventListener('click', () =>
          copyText(commands[Number(button.dataset.index)][2], 'Command copied')
        ));
      }
      document.getElementById('ops-q').addEventListener('input', render);
      document.getElementById('ops-category').addEventListener('change', render);
      render();
    }

    function renderGitCheatsheet(mount) {
      const cmds = [
        ['git status -sb', 'Compact working tree and branch status'],
        ['git checkout -b feat/new-tool', 'Create and switch to a new branch'],
        ['git rebase -i HEAD~3', 'Interactively squash, reorder, or edit last 3 commits'],
        ['git stash push -m "wip"', 'Save uncommitted changes on stash stack'],
        ['git reset --soft HEAD~1', 'Undo last commit while keeping changes staged'],
        ['git cherry-pick <sha>', 'Apply a specific commit onto current branch']
      ];
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:8px;">
          ${cmds.map(([c, d]) => `<div style="padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;"><div><code style="color:#10b981;font-weight:700;">${escapeHtml(c)}</code><div style="font-size:12.5px;opacity:0.75;margin-top:2px;">${escapeHtml(d)}</div></div><button onclick="copyText('${escapeHtml(c)}', 'Command copied')" class="btn-sec" style="padding:4px 10px;font-size:12px;">Copy</button></div>`).join('')}
        </div>
      `;
    }

    function renderRandomPort(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <button id="rp-gen" class="btn-pri">Generate Port (1024–65535)</button>
            <button onclick="copyText(document.getElementById('rp-out').value, 'Port copied')" class="btn-sec">Copy</button>
          </div>
          <div>${fieldLabel('Port Number')}<input id="rp-out" type="text" readonly class="ui-input" style="max-width:180px;font-size:18px;font-weight:700;"></div>
        </div>
      `;
      function gen() {
        const b = new Uint32Array(1);
        crypto.getRandomValues(b);
        document.getElementById('rp-out').value = String(1024 + (b[0] % (65535 - 1024 + 1)));
      }
      document.getElementById('rp-gen').addEventListener('click', gen);
      gen();
    }

    function renderAsciiBanner(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div>${fieldLabel('Banner Text')}<input id="ab-in" type="text" maxlength="60" value="BUILD PASSED" class="ui-input"></div>
          <div>
            ${fieldLabel('Boxed ASCII Banner')}
            <textarea id="ab-out" rows="4" readonly class="ui-textarea"></textarea>
            <div style="margin-top:8px;"><button onclick="copyText(document.getElementById('ab-out').value, 'Banner copied')" class="btn-sec">Copy Banner</button></div>
          </div>
        </div>
      `;
      function run() {
        const txt = document.getElementById('ab-in').value || 'DEVBOX';
        const line = '+' + '-'.repeat(txt.length + 4) + '+';
        document.getElementById('ab-out').value = `${line}\n|  ${txt}  |\n${line}`;
      }
      document.getElementById('ab-in').addEventListener('input', run);
      run();
    }

    function renderPassphraseGenerator(mount) {
      const pool = ['amber','anchor','breeze','canyon','cedar','cobalt','comet','coral','delta','ember','falcon','fjord','glacier','harbor','horizon','indigo','jasper','kestrel','lantern','meadow','nebula','orbit','quartz','river','summit','timber','velvet','zephyr'];
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <label style="font-size:13px;">Words: <input id="pp-n" type="number" min="2" max="10" value="4" class="ui-input" style="width:72px;display:inline-block;"></label>
            <select id="pp-sep" class="ui-select" style="width:120px;"><option value="-" selected>Hyphen (-)</option><option value="_">Underscore (_)</option><option value=".">Dot (.)</option><option value=" ">Space</option></select>
            <button id="pp-gen" class="btn-pri">Generate</button>
            <button onclick="copyText(document.getElementById('pp-out').value, 'Passphrase copied')" class="btn-sec">Copy</button>
          </div>
          <div>${fieldLabel('Passphrase')}<input id="pp-out" type="text" readonly class="ui-input"></div>
        </div>
      `;
      function gen() {
        const n = Math.min(10, Math.max(2, Number(document.getElementById('pp-n').value) || 4));
        const sep = document.getElementById('pp-sep').value;
        const rnd = new Uint32Array(n);
        crypto.getRandomValues(rnd);
        document.getElementById('pp-out').value = Array.from({ length: n }, (_, i) => pool[rnd[i] % pool.length]).join(sep);
      }
      ['pp-n', 'pp-sep'].forEach(id => document.getElementById(id).addEventListener('input', gen));
      document.getElementById('pp-gen').addEventListener('click', gen);
      gen();
    }

    function renderTextBinary(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-2">
            <div>${fieldLabel('UTF-8 Text')}<textarea id="tb-t" rows="6" class="ui-textarea">Hi!</textarea></div>
            <div>${fieldLabel('8-bit Binary')}<textarea id="tb-b" rows="6" class="ui-textarea"></textarea></div>
          </div>
          <div id="tb-err" style="font-size:12px;color:#ef4444;"></div>
        </div>
      `;
      const t = document.getElementById('tb-t'), b = document.getElementById('tb-b'), err = document.getElementById('tb-err');
      t.addEventListener('input', () => { err.textContent = ''; b.value = Array.from(utf8ToBytes(t.value)).map(x => x.toString(2).padStart(8, '0')).join(' '); });
      b.addEventListener('input', () => {
        try {
          const clean = b.value.trim();
          if (!clean) { t.value = ''; err.textContent = ''; return; }
          const bytes = clean.split(/\s+/).map(tok => {
            if (!/^[01]{8}$/.test(tok)) throw new Error('Expected space-separated 8-bit bytes');
            return parseInt(tok, 2);
          });
          t.value = bytesToUtf8(new Uint8Array(bytes));
          err.textContent = '';
        } catch (e) { err.textContent = e.message; }
      });
      t.dispatchEvent(new Event('input'));
    }

    function renderTextHex(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-2">
            <div>${fieldLabel('UTF-8 Text')}<textarea id="th-t" rows="6" class="ui-textarea">DevBox</textarea></div>
            <div>${fieldLabel('Hex Bytes')}<textarea id="th-h" rows="6" class="ui-textarea"></textarea></div>
          </div>
          <div id="th-err" style="font-size:12px;color:#ef4444;"></div>
        </div>
      `;
      const t = document.getElementById('th-t'), h = document.getElementById('th-h'), err = document.getElementById('th-err');
      t.addEventListener('input', () => { err.textContent = ''; h.value = Array.from(utf8ToBytes(t.value)).map(x => x.toString(16).padStart(2, '0')).join(' '); });
      h.addEventListener('input', () => {
        try {
          const clean = h.value.replace(/\s+/g, '');
          if (!clean) { t.value = ''; err.textContent = ''; return; }
          if (!/^[0-9a-fA-F]+$/.test(clean) || clean.length % 2 !== 0) throw new Error('Expected even number of hex chars');
          const bytes = [];
          for (let i = 0; i < clean.length; i += 2) bytes.push(parseInt(clean.slice(i, i + 2), 16));
          t.value = bytesToUtf8(new Uint8Array(bytes));
          err.textContent = '';
        } catch (e) { err.textContent = e.message; }
      });
      t.dispatchEvent(new Event('input'));
    }

    function renderMathEvaluator(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div>${fieldLabel('Arithmetic Expression (+, -, *, /, %, **, parentheses)')}<input id="me-in" type="text" value="(120 + 30) * 1.08 - 5" class="ui-input"></div>
          <div id="me-out" style="padding:12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);font-family:monospace;font-size:16px;font-weight:700;color:#10b981;"></div>
        </div>
      `;
      function evalExpr(expr) {
        const src = expr.trim();
        if (!src) return '';
        if (!/^[0-9+\-*/().%\s^eE]+$/.test(src) || /[a-df-zA-DF-Z]/.test(src)) {
          throw new Error('Only numbers and +, -, *, /, %, **, () are allowed');
        }
        const normalized = src.replace(/\^/g, '**');
        let idx = 0;
        function skipWs() { while (idx < normalized.length && /\s/.test(normalized[idx])) idx++; }
        function parseExpr() {
          let val = parseTerm();
          while (true) {
            skipWs();
            const op = normalized[idx];
            if (op === '+' || op === '-') {
              idx++;
              const rhs = parseTerm();
              val = op === '+' ? val + rhs : val - rhs;
            } else break;
          }
          return val;
        }
        function parseTerm() {
          let val = parsePower();
          while (true) {
            skipWs();
            const op = normalized[idx];
            if (op === '*' && normalized[idx + 1] !== '*') {
              idx++;
              val *= parsePower();
            } else if (op === '/') {
              idx++;
              const rhs = parsePower();
              if (rhs === 0) throw new Error('Division by zero');
              val /= rhs;
            } else if (op === '%') {
              idx++;
              val %= parsePower();
            } else break;
          }
          return val;
        }
        function parsePower() {
          let val = parseUnary();
          skipWs();
          if (normalized[idx] === '*' && normalized[idx + 1] === '*') {
            idx += 2;
            val = Math.pow(val, parsePower());
          }
          return val;
        }
        function parseUnary() {
          skipWs();
          if (normalized[idx] === '+') { idx++; return parseUnary(); }
          if (normalized[idx] === '-') { idx++; return -parseUnary(); }
          return parsePrimary();
        }
        function parsePrimary() {
          skipWs();
          if (normalized[idx] === '(') {
            idx++;
            const val = parseExpr();
            skipWs();
            if (normalized[idx] !== ')') throw new Error('Missing closing parenthesis');
            idx++;
            return val;
          }
          const start = idx;
          while (idx < normalized.length && /[0-9.]/.test(normalized[idx])) idx++;
          if (start === idx) throw new Error('Unexpected token');
          const num = Number(normalized.slice(start, idx));
          if (Number.isNaN(num)) throw new Error('Invalid number');
          return num;
        }
        const result = parseExpr();
        skipWs();
        if (idx < normalized.length) throw new Error('Unexpected trailing characters');
        if (!Number.isFinite(result)) throw new Error('Result is not finite');
        return result;
      }
      function run() {
        const out = document.getElementById('me-out');
        try {
          const res = evalExpr(document.getElementById('me-in').value);
          out.style.color = '#10b981';
          out.textContent = res === '' ? '—' : String(res);
        } catch (e) {
          out.style.color = '#ef4444';
          out.textContent = '✕ ' + e.message;
        }
      }
      document.getElementById('me-in').addEventListener('input', run);
      run();
    }

    function renderLoanCalculator(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:14px;">
          <div class="grid-3">
            <div>${fieldLabel('Principal Amount')}<input id="ln2-p" type="number" min="1" step="any" value="25000" class="ui-input"></div>
            <div>${fieldLabel('Annual Interest (%)')}<input id="ln2-r" type="number" min="0" step="any" value="6.5" class="ui-input"></div>
            <div>${fieldLabel('Term (Months)')}<input id="ln2-n" type="number" min="1" step="1" value="36" class="ui-input"></div>
          </div>
          <div id="ln2-out" class="grid-3"></div>
        </div>
      `;
      function run() {
        const P = Math.max(0, Number(document.getElementById('ln2-p').value) || 0);
        const annualRate = Math.max(0, Number(document.getElementById('ln2-r').value) || 0);
        const n = Math.max(1, Math.floor(Number(document.getElementById('ln2-n').value) || 1));
        const r = annualRate / 100 / 12;
        const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        const total = emi * n;
        const interest = Math.max(0, total - P);
        document.getElementById('ln2-out').innerHTML = [
          ['Monthly Payment', emi.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })],
          ['Total Interest', interest.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })],
          ['Total Payment', total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })]
        ].map(([k, v]) => `<div style="padding:12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);"><div style="font-size:11px;opacity:0.6;">${k}</div><div style="font-family:monospace;font-size:16px;font-weight:700;margin-top:3px;color:#10b981;">${v}</div></div>`).join('');
      }
      ['ln2-p', 'ln2-r', 'ln2-n'].forEach(id => document.getElementById(id).addEventListener('input', run));
      run();
    }

    function renderStopwatch(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:14px;">
          <div id="sw-disp" style="font-family:monospace;font-size:32px;font-weight:700;color:#10b981;">00:00.00</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="sw-start" class="btn-pri">Start</button>
            <button id="sw-lap" class="btn-sec">Lap</button>
            <button id="sw-reset" class="btn-sec">Reset</button>
          </div>
          <div id="sw-laps" style="display:flex;flex-direction:column;gap:6px;font-family:monospace;font-size:13px;"></div>
        </div>
      `;
      let elapsed = 0, lastStart = 0, timer = null, lapCount = 0;
      const disp = document.getElementById('sw-disp'), laps = document.getElementById('sw-laps'), startBtn = document.getElementById('sw-start');
      function fmt(ms) {
        const totalCs = Math.floor(ms / 10);
        const cs = String(totalCs % 100).padStart(2, '0');
        const totalSec = Math.floor(totalCs / 100);
        const sec = String(totalSec % 60).padStart(2, '0');
        const min = String(Math.floor(totalSec / 60)).padStart(2, '0');
        return `${min}:${sec}.${cs}`;
      }
      function curMs() { return elapsed + (timer ? performance.now() - lastStart : 0); }
      function tick() { disp.textContent = fmt(curMs()); }
      startBtn.addEventListener('click', () => {
        if (timer) {
          elapsed += performance.now() - lastStart;
          clearInterval(timer);
          timer = null;
          startBtn.textContent = 'Resume';
          tick();
        } else {
          lastStart = performance.now();
          timer = setInterval(tick, 30);
          startBtn.textContent = 'Pause';
        }
      });
      document.getElementById('sw-lap').addEventListener('click', () => {
        const ms = curMs();
        if (ms <= 0) return;
        lapCount++;
        const row = document.createElement('div');
        row.style.cssText = 'padding:6px 10px;border-radius:8px;border:1px solid rgba(148,163,184,0.18);';
        row.textContent = `Lap #${lapCount} — ${fmt(ms)}`;
        laps.prepend(row);
      });
      document.getElementById('sw-reset').addEventListener('click', () => {
        if (timer) { clearInterval(timer); timer = null; }
        elapsed = 0; lapCount = 0; startBtn.textContent = 'Start'; disp.textContent = '00:00.00'; laps.innerHTML = '';
      });
    }

    function renderIpRangeChecker(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-2">
            <div>${fieldLabel('IPv4 Address')}<input id="rc2-ip" type="text" value="192.168.1.45" class="ui-input"></div>
            <div>${fieldLabel('CIDR Block')}<input id="rc2-cidr" type="text" value="192.168.1.0/24" class="ui-input"></div>
          </div>
          <div id="rc2-out" style="padding:12px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);font-family:monospace;font-size:13.5px;"></div>
        </div>
      `;
      function toInt(s) {
        const p = s.trim().split('.');
        if (p.length !== 4) return null;
        let n = 0;
        for (const x of p) {
          if (!/^\d+$/.test(x)) return null;
          const v = Number(x);
          if (v < 0 || v > 255) return null;
          n = (n << 8) + v;
        }
        return n >>> 0;
      }
      function run() {
        const out = document.getElementById('rc2-out');
        const ip = toInt(document.getElementById('rc2-ip').value);
        const parts = document.getElementById('rc2-cidr').value.trim().split('/');
        const netIp = toInt(parts[0] || '');
        const prefix = Number(parts[1]);
        if (ip === null || netIp === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
          out.innerHTML = `<span style="color:#ef4444;">Enter a valid IPv4 address and CIDR block (e.g. 10.0.0.0/8)</span>`;
          return;
        }
        const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
        const inside = ((ip & mask) >>> 0) === ((netIp & mask) >>> 0);
        out.innerHTML = inside
          ? `<span style="color:#10b981;">✓ ${escapeHtml(document.getElementById('rc2-ip').value.trim())} is INSIDE ${escapeHtml(document.getElementById('rc2-cidr').value.trim())}</span>`
          : `<span style="color:#f59e0b;">✕ ${escapeHtml(document.getElementById('rc2-ip').value.trim())} is OUTSIDE ${escapeHtml(document.getElementById('rc2-cidr').value.trim())}</span>`;
      }
      ['rc2-ip', 'rc2-cidr'].forEach(id => document.getElementById(id).addEventListener('input', run));
      run();
    }

    function inferJsonSchema(value) {
      if (value === null) return { type: 'null' };
      if (Array.isArray(value)) {
        return value.length ? { type: 'array', items: inferJsonSchema(value[0]) } : { type: 'array', items: {} };
      }
      if (typeof value === 'object') {
        const properties = {};
        for (const [key, child] of Object.entries(value)) properties[key] = inferJsonSchema(child);
        return { type: 'object', properties, required: Object.keys(properties) };
      }
      return { type: typeof value };
    }

    function jsonDiff(a, b, path = '$') {
      const rows = [];
      if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) {
        return [`${path}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`];
      }
      if (a && b && typeof a === 'object') {
        const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].sort();
        for (const key of keys) {
          if (!(key in a)) rows.push(`${path}.${key}: added ${JSON.stringify(b[key])}`);
          else if (!(key in b)) rows.push(`${path}.${key}: removed ${JSON.stringify(a[key])}`);
          else rows.push(...jsonDiff(a[key], b[key], `${path}.${key}`));
        }
      } else if (a !== b) rows.push(`${path}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
      return rows;
    }

    function shannonEntropy(text) {
      if (!text) return 0;
      const counts = new Map();
      for (const char of text) counts.set(char, (counts.get(char) || 0) + 1);
      let entropy = 0;
      for (const count of counts.values()) {
        const p = count / text.length;
        entropy -= p * Math.log2(p);
      }
      return entropy;
    }

    function levenshtein(a, b) {
      const rows = Array.from({ length: b.length + 1 }, (_, i) => [i]);
      for (let i = 0; i <= a.length; i++) rows[0][i] = i;
      for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
          rows[i][j] = b[i - 1] === a[j - 1]
            ? rows[i - 1][j - 1]
            : Math.min(rows[i - 1][j - 1], rows[i][j], rows[i - 1][j]) + 1;
        }
      }
      return rows[b.length][a.length];
    }

    function decodeJwtText(text) {
      const parts = text.trim().split('.');
      if (parts.length !== 3) throw new Error('Expected a compact three-part JWT.');
      const decode = part => JSON.parse(bytesToUtf8(base64ToBytes(part.replace(/-/g, '+').replace(/_/g, '/'))));
      return { header: decode(parts[0]), payload: decode(parts[1]) };
    }

    async function shaFile(file, algo = 'SHA-256') {
      const buffer = await file.arrayBuffer();
      const digest = await crypto.subtle.digest(algo, buffer);
      return bytesToHex(new Uint8Array(digest));
    }

    function parseDelimited(text, delimiter = ',') {
      const rows = [];
      let row = [];
      let cell = '';
      let quoted = false;
      for (let i = 0; i < text.length; i++) {
        const char = text[i];
        if (quoted) {
          if (char === '"' && text[i + 1] === '"') { cell += '"'; i++; }
          else if (char === '"') quoted = false;
          else cell += char;
        } else if (char === '"' && cell === '') quoted = true;
        else if (char === delimiter) { row.push(cell); cell = ''; }
        else if (char === '\n' || char === '\r') {
          if (char === '\r' && text[i + 1] === '\n') i++;
          row.push(cell); rows.push(row); row = []; cell = '';
        } else cell += char;
      }
      if (quoted) throw new Error('CSV contains an unclosed quoted field.');
      if (cell || row.length) { row.push(cell); rows.push(row); }
      return rows.filter(r => r.some(value => value !== ''));
    }

    function serializeCsv(rows) {
      return rows.map(row => row.map(value => {
        const text = String(value ?? '');
        return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
      }).join(',')).join('\n');
    }

    function validateJsonSchema(value, schema, path = '$') {
      const errors = [];
      const type = Array.isArray(value) ? 'array' : value === null ? 'null' : Number.isInteger(value) ? 'integer' : typeof value;
      const expected = schema.type;
      if (expected && !(expected === type || expected === 'number' && type === 'integer' || Array.isArray(expected) && expected.includes(type))) {
        errors.push(`${path}: expected ${Array.isArray(expected) ? expected.join(' or ') : expected}, got ${type}`);
        return errors;
      }

      function readDerNode(bytes, offset = 0) {
        if (offset >= bytes.length) throw new Error('Malformed DER: unexpected end of data.');
        const start = offset;
        const tag = bytes[offset++];
        let length = bytes[offset++];
        if (length & 0x80) {
          const count = length & 0x7f;
          if (!count || count > 4 || offset + count > bytes.length) throw new Error('Malformed DER length.');
          length = 0;
          for (let i = 0; i < count; i++) length = length * 256 + bytes[offset++];
        }
        const contentStart = offset;
        const end = contentStart + length;
        if (end > bytes.length) throw new Error('Malformed DER: value exceeds input length.');
        return { tag, start, contentStart, end, length, bytes };
      }

      function derChildren(node) {
        const children = [];
        let offset = node.contentStart;
        while (offset < node.end) {
          const child = readDerNode(node.bytes, offset);
          children.push(child);
          offset = child.end;
        }
        return children;
      }

      function derText(node) {
        return new TextDecoder(node.tag === 0x0c ? 'utf-8' : 'utf-8', { fatal: false }).decode(node.bytes.slice(node.contentStart, node.end));
      }

      function derOid(node) {
        const data = node.bytes.slice(node.contentStart, node.end);
        if (!data.length) return '';
        const first = Math.min(2, Math.floor(data[0] / 40));
        const ids = [first, data[0] - first * 40];
        let value = 0;
        for (let i = 1; i < data.length; i++) {
          value = value * 128 + (data[i] & 0x7f);
          if (!(data[i] & 0x80)) { ids.push(value); value = 0; }
        }
        return ids.join('.');
      }

      function derTime(node) {
        const raw = derText(node);
        if (node.tag === 0x17) {
          const match = raw.match(/^(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?Z$/);
          if (!match) return raw;
          const year = Number(match[1]) >= 50 ? 1900 + Number(match[1]) : 2000 + Number(match[1]);
          return new Date(Date.UTC(year, Number(match[2]) - 1, Number(match[3]), Number(match[4]), Number(match[5]), Number(match[6] || 0))).toISOString();
        }
        const match = raw.match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?Z$/);
        return match ? new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), Number(match[4]), Number(match[5]), Number(match[6] || 0))).toISOString() : raw;
      }

      function derDistinguishedName(node) {
        const labels = {
          '2.5.4.3':'CN','2.5.4.6':'C','2.5.4.7':'L','2.5.4.8':'ST',
          '2.5.4.10':'O','2.5.4.11':'OU','1.2.840.113549.1.9.1':'emailAddress'
        };
        return derChildren(node).flatMap(set => derChildren(set).map(pair => {
          const [oid, value] = derChildren(pair);
          return oid && value ? `${labels[derOid(oid)] || derOid(oid)}=${derText(value)}` : '';
        })).filter(Boolean).join(', ');
      }

      function parsePemCertificate(pem) {
        const block = pem.match(/-----BEGIN CERTIFICATE-----([\s\S]*?)-----END CERTIFICATE-----/);
        if (!block) throw new Error('Could not find a complete BEGIN/END CERTIFICATE PEM block.');
        const der = base64ToBytes(block[1].replace(/\s/g, ''));
        const root = readDerNode(der);
        if (root.tag !== 0x30) throw new Error('Certificate DER is not a sequence.');
        const certificate = derChildren(root);
        const tbs = derChildren(certificate[0]);
        let index = tbs[0]?.tag === 0xa0 ? 1 : 0;
        const serial = tbs[index++];
        const signature = tbs[index++];
        const issuer = tbs[index++];
        const validity = derChildren(tbs[index++]);
        const subject = tbs[index++];
        const publicKeyInfo = derChildren(tbs[index++]);
        const publicKeyAlgorithm = derChildren(publicKeyInfo[0])[0];
        const extensions = tbs.find(node => node.tag === 0xa3);
        const sans = [];
        if (extensions) {
          for (const extension of derChildren(extensions)[0] ? derChildren(derChildren(extensions)[0]) : []) {
            const parts = derChildren(extension);
            if (parts[0] && derOid(parts[0]) === '2.5.29.17') {
              const octets = parts.find(part => part.tag === 0x04);
              if (!octets) continue;
              const namesNode = readDerNode(der.slice(octets.contentStart, octets.end));
              for (const name of derChildren(namesNode)) if (name.tag === 0x82) sans.push(derText(name));
            }
          }
        }
        return {
          der, serial: bytesToHex(der.slice(serial.contentStart, serial.end)),
          issuer: derDistinguishedName(issuer), subject: derDistinguishedName(subject),
          notBefore: derTime(validity[0]), notAfter: derTime(validity[1]),
          publicKeyAlgorithm: publicKeyAlgorithm ? derOid(publicKeyAlgorithm) : 'unknown',
          sans, signatureAlgorithm: derOid(derChildren(certificate[1])[0])
        };
      }

      async function formatCertificateDetails(certificate) {
        const fingerprint = bytesToHex(new Uint8Array(await crypto.subtle.digest('SHA-256', certificate.der)));
        return `Subject: ${certificate.subject}\nIssuer: ${certificate.issuer}\nValid from: ${certificate.notBefore}\nValid until: ${certificate.notAfter}\nSerial: ${certificate.serial}\nPublic key algorithm OID: ${certificate.publicKeyAlgorithm}\nSignature algorithm OID: ${certificate.signatureAlgorithm}\nSubject alternative names: ${certificate.sans.join(', ') || '(none found)'}\nSHA-256 fingerprint: ${fingerprint}`;
      }

      function parseOpenPgpPackets(bytes) {
        const packets = [];
        let offset = 0;
        while (offset < bytes.length) {
          const header = bytes[offset++];
          if (!(header & 0x80)) throw new Error('Invalid OpenPGP packet header.');
          const tag = header & 0x40 ? header & 0x3f : (header >> 2) & 0x0f;
          const readLength = () => {
            if (offset >= bytes.length) throw new Error('Truncated OpenPGP packet.');
            const first = bytes[offset++];
            if (first < 192) return first;
            if (first < 224) return ((first - 192) << 8) + bytes[offset++] + 192;
            if (first === 255) {
              const length = bytes[offset] * 0x1000000 + (bytes[offset+1] << 16) + (bytes[offset+2] << 8) + bytes[offset+3];
              offset += 4;
              return length;
            }
            return 1 << (first & 0x1f);
          };
          if (header & 0x40) {
            let length = readLength();
            const chunks = [];
            while (true) {
              if (offset + length > bytes.length) throw new Error('Truncated OpenPGP packet body.');
              chunks.push(bytes.slice(offset, offset + length));
              offset += length;
              if (offset >= bytes.length || bytes[offset] < 224 || bytes[offset] > 254) break;
              length = readLength();
            }
            const body = new Uint8Array(chunks.reduce((sum, chunk) => sum + chunk.length, 0));
            let cursor = 0;
            for (const chunk of chunks) { body.set(chunk, cursor); cursor += chunk.length; }
            packets.push({ tag, body });
          } else {
            const lengthType = header & 3;
            const length = lengthType === 0 ? bytes[offset++] :
              lengthType === 1 ? ((bytes[offset++] << 8) | bytes[offset++]) :
              lengthType === 2 ? (bytes[offset++] * 0x1000000 + (bytes[offset++] << 16) + (bytes[offset++] << 8) + bytes[offset++]) :
              bytes.length - offset;
            if (offset + length > bytes.length) throw new Error('Truncated OpenPGP packet body.');
            packets.push({ tag, body: bytes.slice(offset, offset + length) });
            offset += length;
          }
        }
        return packets;
      }

      function pemEncode(label, bytes) {
        const base64 = bytesToBase64(new Uint8Array(bytes));
        const wrapped = base64.match(/.{1,64}/g)?.join('\n') || '';
        return `-----BEGIN ${label}-----\n${wrapped}\n-----END ${label}-----`;
      }
      if (Object.hasOwn(schema, 'const') && JSON.stringify(value) !== JSON.stringify(schema.const)) errors.push(`${path}: must equal ${JSON.stringify(schema.const)}`);
      if (Array.isArray(schema.enum) && !schema.enum.some(item => JSON.stringify(item) === JSON.stringify(value))) errors.push(`${path}: value is not in enum`);
      if (typeof value === 'string') {
        if (schema.minLength !== undefined && value.length < schema.minLength) errors.push(`${path}: shorter than minLength ${schema.minLength}`);
        if (schema.maxLength !== undefined && value.length > schema.maxLength) errors.push(`${path}: longer than maxLength ${schema.maxLength}`);
        if (schema.pattern && !(new RegExp(schema.pattern)).test(value)) errors.push(`${path}: does not match pattern ${schema.pattern}`);
      }
      if (typeof value === 'number') {
        if (schema.minimum !== undefined && value < schema.minimum) errors.push(`${path}: below minimum ${schema.minimum}`);
        if (schema.maximum !== undefined && value > schema.maximum) errors.push(`${path}: above maximum ${schema.maximum}`);
      }
      if (Array.isArray(value)) {
        if (schema.minItems !== undefined && value.length < schema.minItems) errors.push(`${path}: fewer than minItems ${schema.minItems}`);
        if (schema.maxItems !== undefined && value.length > schema.maxItems) errors.push(`${path}: more than maxItems ${schema.maxItems}`);
        if (schema.items) value.forEach((item, index) => errors.push(...validateJsonSchema(item, schema.items, `${path}[${index}]`)));
      }
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        for (const key of schema.required || []) if (!Object.hasOwn(value, key)) errors.push(`${path}.${key}: required property is missing`);
        for (const [key, propertySchema] of Object.entries(schema.properties || {})) {
          if (Object.hasOwn(value, key)) errors.push(...validateJsonSchema(value[key], propertySchema, `${path}.${key}`));
        }
        if (schema.additionalProperties === false) {
          for (const key of Object.keys(value)) if (!Object.hasOwn(schema.properties || {}, key)) errors.push(`${path}.${key}: additional property is not allowed`);
        }
      }
      return errors;
    }

    function dateFromWallTime(value, zone) {
      const parts = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
      if (!parts) throw new Error('Enter a valid date and time.');
      const [year, month, day, hour, minute] = parts.slice(1).map(Number);
      const wallTime = Date.UTC(year, month - 1, day, hour, minute);
      const formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
      });
      let timestamp = wallTime;
      for (let i = 0; i < 4; i++) {
        const fields = Object.fromEntries(formatter.formatToParts(new Date(timestamp)).map(part => [part.type, part.value]));
        const represented = Date.UTC(
          Number(fields.year), Number(fields.month) - 1, Number(fields.day),
          Number(fields.hour) % 24, Number(fields.minute), Number(fields.second)
        );
        timestamp += wallTime - represented;
      }
      const actual = Object.fromEntries(formatter.formatToParts(new Date(timestamp)).map(part => [part.type, part.value]));
      if (Number(actual.year) !== year || Number(actual.month) !== month || Number(actual.day) !== day ||
          Number(actual.hour) % 24 !== hour || Number(actual.minute) !== minute) {
        throw new Error('That local time does not exist in this timezone because the clock moves forward.');
      }
      return new Date(timestamp);
    }

    function parseIpv6(value) {
      let address = value.toLowerCase();
      if (address.includes('.')) {
        const lastColon = address.lastIndexOf(':');
        const ipv4Text = address.slice(lastColon + 1);
        if (!/^\d{1,3}(?:\.\d{1,3}){3}$/.test(ipv4Text)) throw new Error('Invalid embedded IPv4 address.');
        const ipv4 = ipv4Text.split('.').map(Number);
        if (ipv4.some(part => part > 255)) throw new Error('Invalid embedded IPv4 address.');
        address = `${address.slice(0, lastColon)}:${((ipv4[0] << 8) | ipv4[1]).toString(16)}:${((ipv4[2] << 8) | ipv4[3]).toString(16)}`;
      }
      if ((address.match(/::/g) || []).length > 1) throw new Error('IPv6 may contain only one :: compression marker.');
      const halves = address.split('::');
      const left = halves[0] ? halves[0].split(':') : [];
      const right = halves[1] ? halves[1].split(':') : [];
      const missing = 8 - left.length - right.length;
      if ((halves.length === 1 && missing !== 0) || (halves.length === 2 && missing < 1)) throw new Error('Invalid IPv6 address length.');
      const groups = [...left, ...Array(missing).fill('0'), ...right];
      if (groups.length !== 8 || groups.some(group => !/^[0-9a-f]{1,4}$/.test(group))) throw new Error('Invalid IPv6 hextet.');
      return groups.reduce((result, group) => (result << 16n) | BigInt(`0x${group}`), 0n);
    }

    function formatIpv6(value) {
      const groups = Array.from({ length: 8 }, (_, index) => Number((value >> BigInt((7 - index) * 16)) & 0xffffn).toString(16));
      let bestStart = -1, bestLength = 1;
      for (let i = 0; i < groups.length;) {
        if (groups[i] !== '0') { i++; continue; }
        let end = i;
        while (end < groups.length && groups[end] === '0') end++;
        if (end - i > bestLength) { bestStart = i; bestLength = end - i; }
        i = end;
      }
      if (bestStart < 0) return groups.join(':');
      const left = groups.slice(0, bestStart).join(':');
      const right = groups.slice(bestStart + bestLength).join(':');
      return `${left}::${right}`;
    }

    function renderCidrRangeCalculator(mount) {
      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:16px;">
          <div class="grid-3">
            <div>${fieldLabel('IP version')}<select id="cidr-version" class="ui-select"><option value="ipv4">IPv4</option><option value="ipv6">IPv6</option></select></div>
            <div style="grid-column:span 2;">${fieldLabel('IP address or CIDR block')}<input id="cidr-address" type="text" value="192.168.10.25" placeholder="192.168.10.25 or 192.168.10.25/24" spellcheck="false" class="ui-input"></div>
            <div>${fieldLabel('Network prefix')}<select id="cidr-prefix" class="ui-select"></select></div>
          </div>
          <div>
            <div style="font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;opacity:.65;margin-bottom:8px;">Common prefixes</div>
            <div id="cidr-presets" style="display:flex;gap:8px;flex-wrap:wrap;"></div>
          </div>
          <div id="cidr-error" role="alert" style="display:none;padding:10px 12px;border:1px solid rgba(239,68,68,.35);border-radius:10px;color:#fca5a5;background:rgba(127,29,29,.15);"></div>
          <section id="cidr-results" aria-live="polite" style="display:flex;flex-direction:column;gap:14px;">
            <div id="cidr-summary" style="padding:18px;border:1px solid rgba(16,185,129,.3);border-radius:14px;background:linear-gradient(135deg,rgba(16,185,129,.13),rgba(13,148,136,.04));"></div>
            <div id="cidr-details" class="grid-3"></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button id="cidr-copy-network" type="button" class="btn-pri">Copy network CIDR</button>
              <button id="cidr-copy-details" type="button" class="btn-sec">Copy all details</button>
            </div>
          </section>
          <div style="font-size:12px;opacity:.65;">IPv4 /31 networks use both addresses as hosts (RFC 3021); /32 identifies one host. IPv6 has no broadcast address.</div>
        </div>
      `;

      const versionSelect = document.getElementById('cidr-version');
      const addressInput = document.getElementById('cidr-address');
      const prefixSelect = document.getElementById('cidr-prefix');
      const presets = document.getElementById('cidr-presets');
      const error = document.getElementById('cidr-error');
      const summary = document.getElementById('cidr-summary');
      const details = document.getElementById('cidr-details');
      const copyNetworkButton = document.getElementById('cidr-copy-network');
      const copyDetailsButton = document.getElementById('cidr-copy-details');
      let networkCidr = '';
      let plainSummary = '';

      function ipv4Text(value) {
        return [24, 16, 8, 0].map(shift => (value >>> shift) & 255).join('.');
      }

      function formatCount(count) {
        return count.toLocaleString();
      }

      function addressType(version, value) {
        if (version === 'ipv4') {
          const first = Number(value.split('.')[0]);
          const second = Number(value.split('.')[1]);
          if (first === 0) return 'This network';
          if (first === 10 || (first === 172 && second >= 16 && second <= 31) || (first === 192 && second === 168)) return 'Private-use';
          if (first === 127) return 'Loopback';
          if (first === 169 && second === 254) return 'Link-local';
          if (first >= 224 && first <= 239) return 'Multicast';
          if (value === '255.255.255.255') return 'Limited broadcast';
          return 'Other / public range';
        }
        const normalized = value.toLowerCase();
        if (normalized === '::') return 'Unspecified';
        if (normalized === '::1') return 'Loopback';
        if (/^f[cd]/.test(normalized)) return 'Unique local (ULA)';
        if (/^fe[89ab]/.test(normalized)) return 'Link-local';
        if (/^ff/.test(normalized)) return 'Multicast';
        if (/^[23]/.test(normalized)) return 'Global unicast';
        return 'Other / special range';
      }

      function updatePrefixOptions(preferredPrefix) {
        const isIpv6 = versionSelect.value === 'ipv6';
        const max = isIpv6 ? 128 : 32;
        const previous = Number.isInteger(preferredPrefix) ? preferredPrefix : Number(prefixSelect.value);
        prefixSelect.innerHTML = Array.from({ length: max + 1 }, (_, prefix) => {
          return `<option value="${prefix}">/${prefix}</option>`;
        }).join('');
        prefixSelect.value = String(Number.isInteger(previous) && previous >= 0 && previous <= max
          ? previous
          : isIpv6 ? 64 : 24);
        const common = isIpv6 ? [32, 48, 56, 64, 96, 128] : [8, 16, 20, 24, 28, 30, 31, 32];
        presets.innerHTML = common.map(prefix =>
          `<button type="button" data-prefix="${prefix}" class="btn-sec" style="padding:6px 10px;font-size:12px;">/${prefix}</button>`
        ).join('');
        presets.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
          prefixSelect.value = button.dataset.prefix;
          calculate();
        }));
      }

      function metricCard(label, value, hint = '') {
        return `<div style="padding:12px;border:1px solid rgba(148,163,184,.2);border-radius:11px;min-width:0;">
          <div style="font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;opacity:.62;">${escapeHtml(label)}</div>
          <div style="font-family:ui-monospace,monospace;font-size:14px;font-weight:650;margin-top:5px;overflow-wrap:anywhere;">${escapeHtml(value)}</div>
          ${hint ? `<div style="font-size:11px;opacity:.6;margin-top:4px;">${escapeHtml(hint)}</div>` : ''}
        </div>`;
      }

      function calculate() {
        error.style.display = 'none';
        error.textContent = '';
        networkCidr = '';
        plainSummary = '';
        summary.innerHTML = '';
        details.innerHTML = '';
        copyNetworkButton.disabled = true;
        copyDetailsButton.disabled = true;
        const version = versionSelect.value;
        const prefix = Number(prefixSelect.value);
        const input = addressInput.value.trim();
        let address = input;
        const slash = input.lastIndexOf('/');
        if (slash >= 0) {
          const suppliedPrefix = input.slice(slash + 1);
          if (!/^\d+$/.test(suppliedPrefix)) {
            error.textContent = 'Add a numeric prefix after the slash, such as /24 or /64.';
            error.style.display = 'block';
            return;
          }
          const parsedPrefix = Number(suppliedPrefix);
          if (parsedPrefix < 0 || parsedPrefix > (version === 'ipv6' ? 128 : 32)) {
            error.textContent = `The ${version.toUpperCase()} prefix must be between 0 and ${version === 'ipv6' ? 128 : 32}.`;
            error.style.display = 'block';
            return;
          }
          prefixSelect.value = String(parsedPrefix);
          address = input.slice(0, slash);
        }
        if (!address) {
          error.textContent = 'Enter an IPv4 or IPv6 address.';
          error.style.display = 'block';
          return;
        }

        try {
          if (version === 'ipv4') {
            const parts = address.split('.');
            if (parts.length !== 4 || parts.some(part => !/^\d{1,3}$/.test(part) || Number(part) > 255)) {
              throw new Error('Enter four IPv4 octets from 0 to 255, for example 192.168.10.25.');
            }
            const ip = parts.reduce((value, part) => (value * 256) + Number(part), 0);
            const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
            const network = (ip & mask) >>> 0;
            const broadcast = (network | (~mask >>> 0)) >>> 0;
            const total = 2 ** (32 - prefix);
            const usable = total > 2 ? total - 2 : total;
            const firstHost = total > 2 ? network + 1 : network;
            const lastHost = total > 2 ? broadcast - 1 : broadcast;
            const wildcard = (~mask) >>> 0;
            const networkAddress = ipv4Text(network);
            const broadcastAddress = ipv4Text(broadcast);
            networkCidr = `${networkAddress}/${prefix}`;
            const hostRange = total === 1
              ? networkAddress
              : `${ipv4Text(firstHost)} – ${ipv4Text(lastHost)}`;
            const type = addressType(version, address);
            plainSummary = [
              `Network: ${networkCidr}`,
              `Subnet mask: ${ipv4Text(mask)}`,
              `Wildcard mask: ${ipv4Text(wildcard)}`,
              `Broadcast: ${broadcastAddress}`,
              `Usable host range: ${hostRange}`,
              `Addresses: ${formatCount(total)} total, ${formatCount(usable)} usable`,
              `Address type: ${type}`
            ].join('\n');
            summary.innerHTML = `<div style="font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#34d399;">Network address</div>
              <div style="font-family:ui-monospace,monospace;font-size:clamp(22px,3vw,30px);font-weight:750;margin-top:5px;overflow-wrap:anywhere;">${escapeHtml(networkCidr)}</div>
              <div style="font-size:13px;opacity:.78;margin-top:5px;">${escapeHtml(formatCount(total))} addresses · ${escapeHtml(formatCount(usable))} usable hosts · ${escapeHtml(type)}</div>`;
            details.innerHTML = [
              metricCard('Subnet mask', ipv4Text(mask), `/${prefix} in dotted decimal`),
              metricCard('Wildcard mask', ipv4Text(wildcard)),
              metricCard('Broadcast address', broadcastAddress),
              metricCard('Usable host range', hostRange, total <= 2 ? 'Small subnets use every address' : 'Network and broadcast are excluded'),
              metricCard('Total addresses', formatCount(total)),
              metricCard('Usable hosts', formatCount(usable), prefix === 31 ? 'Point-to-point /31' : prefix === 32 ? 'Single-host /32' : 'Conventional IPv4 host count'),
              metricCard('Input address type', type)
            ].join('');
          } else {
            const addressValue = parseIpv6(address);
            const hostBits = BigInt(128 - prefix);
            const hostMask = hostBits === 128n ? (1n << 128n) - 1n : (1n << hostBits) - 1n;
            const network = addressValue & (((1n << 128n) - 1n) ^ hostMask);
            const last = network | hostMask;
            const count = 1n << hostBits;
            const networkAddress = formatIpv6(network);
            const lastAddress = formatIpv6(last);
            networkCidr = `${networkAddress}/${prefix}`;
            const type = addressType(version, formatIpv6(addressValue));
            plainSummary = [
              `Network: ${networkCidr}`,
              `First address: ${networkAddress}`,
              `Last address: ${lastAddress}`,
              `Address count: ${count.toString()}`,
              `Address type: ${type}`,
              'IPv6 has no broadcast address.'
            ].join('\n');
            summary.innerHTML = `<div style="font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#34d399;">Network prefix</div>
              <div style="font-family:ui-monospace,monospace;font-size:clamp(22px,3vw,30px);font-weight:750;margin-top:5px;overflow-wrap:anywhere;">${escapeHtml(networkCidr)}</div>
              <div style="font-size:13px;opacity:.78;margin-top:5px;">${escapeHtml(count.toLocaleString())} addresses · IPv6 has no broadcast address · ${escapeHtml(type)}</div>`;
            details.innerHTML = [
              metricCard('First address', networkAddress),
              metricCard('Last address', lastAddress),
              metricCard('Total addresses', count.toLocaleString(), `2^${128 - prefix}`),
              metricCard('Prefix length', `/${prefix}`),
              metricCard('Host bits', String(128 - prefix)),
              metricCard('Input address type', type)
            ].join('');
          }
          copyNetworkButton.disabled = false;
          copyDetailsButton.disabled = false;
        } catch (calculationError) {
          networkCidr = '';
          plainSummary = '';
          summary.innerHTML = '';
          details.innerHTML = '';
          error.textContent = calculationError.message;
          error.style.display = 'block';
        }
      }

      versionSelect.addEventListener('change', () => {
        updatePrefixOptions(versionSelect.value === 'ipv6' ? 64 : 24);
        calculate();
      });
      prefixSelect.addEventListener('change', calculate);
      addressInput.addEventListener('input', () => {
        const input = addressInput.value.trim();
        const isIpv6 = input.includes(':');
        const detectedVersion = isIpv6 ? 'ipv6' : 'ipv4';
        if (input && detectedVersion !== versionSelect.value) {
          versionSelect.value = detectedVersion;
          updatePrefixOptions(detectedVersion === 'ipv6' ? 64 : 24);
        }
        const slash = input.lastIndexOf('/');
        if (slash >= 0) {
          const prefix = input.slice(slash + 1);
          if (/^\d+$/.test(prefix) && Number(prefix) <= (versionSelect.value === 'ipv6' ? 128 : 32)) {
            prefixSelect.value = prefix;
          }
        }
        calculate();
      });
      copyNetworkButton.addEventListener('click', () => {
        if (networkCidr) copyText(networkCidr, 'Network CIDR copied');
      });
      copyDetailsButton.addEventListener('click', () => {
        if (plainSummary) copyText(plainSummary, 'CIDR details copied');
      });

      updatePrefixOptions(24);
      calculate();
    }

    function renderSuggestedTool(mount) {
      const tool = TOOLS.find(t => t.id === state.activeToolId);
      const id = tool?.id || '';
      const fileTools = ['image-metadata-viewer', 'image-resizer-converter', 'image-palette-inspector',
        'pdf-inspector', 'file-signature-inspector', 'archive-inspector', 'batch-checksum-calculator'];
      const needsFile = fileTools.includes(id);
      const multipleFiles = id === 'batch-checksum-calculator';
      const generatorTools = ['secure-random-tool', 'lorem-data-generator', 'test-data-generator'];
      const modeOptions = {
        'json-schema-tool': [['infer','Generate schema'],['validate','Validate instance']],
        'yaml-toml-validator': [['yaml','Check YAML syntax'],['toml','Check TOML syntax']],
        'sql-orm-builder': [['prisma','Prisma'],['drizzle','Drizzle'],['sequelize','Sequelize']],
        'code-highlighter': [['shell','Shell'],['sql','SQL'],['json','JSON'],['html','HTML'],['yaml','YAML'],['docker','Dockerfile']],
        'regex-builder': [['email','Email'],['url','URL'],['ipv4','IPv4'],['date','ISO date'],['hex','Hexadecimal']],
        'env-converter': [['json','JSON'],['dotenv','.env'],['shell','Shell exports'],['yaml','YAML'],['docker','Docker ENV']],
        'string-escape-tool': [['json','JSON'],['javascript','JavaScript'],['python','Python'],['shell','POSIX shell']],
        'pem-der-jwk-converter': [['jwk-to-pem','JWK → PEM'],['inspect-pem','Inspect PEM']],
        'secure-random-tool': [['hex','Hexadecimal'],['bytes','Decimal bytes'],['base64','Base64']],
        'dns-record-lookup': [['A','A'],['AAAA','AAAA'],['CNAME','CNAME'],['MX','MX'],['TXT','TXT'],['NS','NS'],['SOA','SOA']],
        'ssl-certificate-checker': [['transparency','Search certificate transparency'],['inspect','Inspect pasted certificate']],
        'cookie-builder-decoder': [['parse-cookie','Parse Cookie header'],['parse-set-cookie','Parse Set-Cookie header'],['build-set-cookie','Build Set-Cookie header']],
        'markdown-table-generator': [['csv','CSV'],['tsv','TSV'],['pipe','Pipe-separated']],
        'lorem-data-generator': [['json','JSON'],['csv','CSV'],['xml','XML']],
        'csv-column-transformer': [['rename','Rename a column'],['reorder','Reorder columns'],['filter','Filter rows'],['deduplicate','Remove duplicate rows']],
        'test-data-generator': [['json','JSON'],['csv','CSV']],
        'timezone-meeting-planner': [],
        'log-timestamp-normalizer': [['iso','Epoch to ISO 8601'],['epoch-ms','ISO to epoch milliseconds'],['epoch-sec','ISO to epoch seconds']],
        'dockerfile-linter': [['basic','Common issues'],['best-practices','Best-practice checks']],
        'docker-compose-validator': [['basic','Compose structure']],
        'kubernetes-yaml-linter': [['basic','Manifest structure']],
        'systemd-unit-parser': [['parse','Parse unit file']],
        'nginx-apache-parser': [['nginx','Nginx'],['apache','Apache']],
        'terraform-variable-formatter': [['hcl','Generate HCL variable'],['json','Convert JSON variables']],
        'image-resizer-converter': [['image/png','PNG'],['image/jpeg','JPEG'],['image/webp','WebP']],
        'svg-optimizer': [['minify','Minify'],['pretty','Format']]
      };
      const samples = {
        'json-schema-tool': '{"name":"Ada","active":true,"roles":["admin"]}',
        'json-jwt-diff': '',
        'yaml-toml-validator': 'name: devbox\nversion: 1',
        'sql-orm-builder': '',
        'code-highlighter': 'echo "Hello, DevBox!"',
        'regex-builder': 'Contact dev@example.com, visit https://example.com, or use 192.168.1.1 on 2024-01-31 (0xCAFE).',
        'unicode-inspector': 'Text with a zero-width space: ​',
        'env-converter': 'PORT=3000\nAPP_NAME=DevBox',
        'string-escape-tool': 'Hello "world"\nNext line',
        'certificate-decoder': '',
        'csr-certificate-inspector': '',
        'pem-der-jwk-converter': '',
        'pgp-fingerprint': '',
        'ssl-certificate-checker': 'example.com',
        'entropy-analyzer': 'correct horse battery staple',
        'secret-exposure-scanner': 'API_KEY=example-not-a-real-secret',
        'hash-format-identifier': 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        'http-header-analyzer': 'HTTP/1.1 200 OK\nContent-Type: application/json\nCache-Control: no-store\nX-Content-Type-Options: nosniff',
        'cookie-builder-decoder': 'session=abc123; theme=dark',
        'webhook-formatter': '{"event":"build.completed","id":123,"success":true}',
        'redirect-url-analyzer': 'https://example.com/path?utm_source=newsletter&next=https%3A%2F%2Fexample.org',
        'markdown-table-generator': 'name,role\nAda,admin\nGrace,engineer',
        'csv-column-transformer': 'name,role,active\nAda,Admin,true\nLin,User,true',
        'similar-text-finder': 'color\ncolour\ncolor\ncolour',
        'template-placeholder-generator': 'Hello {{name}}, build {{count}} is ready.',
        'date-duration-calculator': `${new Date().toISOString().slice(0,10)}\n${new Date(Date.now()+7*86400000).toISOString().slice(0,10)}`,
        'leap-year-calculator': '2028',
        'log-timestamp-normalizer': '1700000000000',
        'terraform-variable-formatter': 'variable "region" {\n  type = string\n  default = "us-central1"\n}',
        'dockerfile-linter': 'FROM node:20-alpine\nWORKDIR /app\nCOPY . .\nUSER node\nCMD ["node", "server.js"]',
        'docker-compose-validator': 'services:\n  web:\n    image: nginx:alpine\n    ports:\n      - "8080:80"',
        'kubernetes-yaml-linter': 'apiVersion: v1\nkind: Pod\nmetadata:\n  name: web\nspec:\n  containers:\n    - name: web\n      image: nginx:1.27',
        'systemd-unit-parser': '[Unit]\nDescription=Example service\n\n[Service]\nExecStart=/usr/bin/example\nRestart=on-failure\n\n[Install]\nWantedBy=multi-user.target',
        'nginx-apache-parser': 'server {\n  listen 80;\n  server_name example.com;\n  location / {\n    return 301 https://example.com$request_uri;\n  }\n}',
        'shell-command-escape': 'file name with spaces.txt',
        'svg-optimizer': '<svg xmlns="http://www.w3.org/2000/svg">\n  <rect width="10" height="10" />\n</svg>'
      };
      const inputLabels = {
        'json-schema-tool':'JSON instance','yaml-toml-validator':'YAML or TOML document',
        'code-highlighter':'Code to highlight','regex-builder':'Text to test against the pattern','unicode-inspector':'Text to inspect',
        'env-converter':'Environment variables or JSON object','string-escape-tool':'Text to escape or unescape',
        'certificate-decoder':'X.509 certificate in PEM format','csr-certificate-inspector':'Certificate signing request in PEM format',
        'pem-der-jwk-converter':'JWK JSON or PEM key','pgp-fingerprint':'Armored PGP public key',
        'entropy-analyzer':'Text to analyze','secret-exposure-scanner':'Text or configuration to scan',
        'hash-format-identifier':'Hash string','dns-record-lookup':'Hostname','whois-lookup':'Domain or IP address',
        'ssl-certificate-checker':'Hostname or pasted PEM certificate',
        'http-header-analyzer':'HTTP response and headers',
        'cookie-builder-decoder':'Cookie or Set-Cookie header','webhook-formatter':'Webhook JSON payload',
        'redirect-url-analyzer':'URL to inspect','markdown-table-generator':'Table data',
        'csv-column-transformer':'CSV data','similar-text-finder':'One item per line',
        'template-placeholder-generator':'Template',
        'date-duration-calculator':'Start and end dates (one per line)',
        'leap-year-calculator':'Year',
        'log-timestamp-normalizer':'Log text or timestamp','dockerfile-linter':'Dockerfile',
        'docker-compose-validator':'Docker Compose YAML','kubernetes-yaml-linter':'Kubernetes manifest YAML',
        'systemd-unit-parser':'Systemd unit file','nginx-apache-parser':'Server configuration',
        'terraform-variable-formatter':'JSON variable declarations or HCL',
        'shell-command-escape':'Command arguments','svg-optimizer':'SVG markup'
      };

      const zoneList = typeof Intl.supportedValuesOf === 'function'
        ? [...new Set(['UTC', Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', ...Intl.supportedValuesOf('timeZone')])].sort()
        : ['UTC', Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', 'America/Los_Angeles', 'America/New_York', 'Europe/London', 'Europe/Berlin', 'Asia/Kuala_Lumpur', 'Asia/Tokyo', 'Australia/Sydney'];
      const zonesMarkup = (selectedZone) => zoneList.map(zone =>
        `<option value="${escapeHtml(zone)}" ${zone === selectedZone ? 'selected' : ''}>${escapeHtml(zone)}</option>`).join('');
      const currentLocal = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      let form = '';

      if (needsFile) {
        form += `<div>${fieldLabel(multipleFiles ? 'Local Files' : 'Local File')}<input id="suggested-file" type="file" ${multipleFiles ? 'multiple' : ''} class="ui-input"></div>`;
        if (id === 'image-resizer-converter') {
          form += `<div class="grid-3">
            <div>${fieldLabel('Width (px)')}<input id="suggested-width" type="number" min="1" value="800" class="ui-input"></div>
            <div>${fieldLabel('Height (px)')}<input id="suggested-height" type="number" min="1" value="600" class="ui-input"></div>
            <div>${fieldLabel('Output Format')}<select id="suggested-mode" class="ui-select">${modeOptions[id].map(([value,label]) => `<option value="${value}">${label}</option>`).join('')}</select></div>
          </div>
          <label style="display:flex;gap:8px;align-items:center;font-size:13px;"><input id="suggested-preserve" type="checkbox" checked> Preserve aspect ratio</label>`;
        }
      } else if (generatorTools.includes(id)) {
        if (modeOptions[id]?.length) form += `<div>${fieldLabel('Output Format')}<select id="suggested-mode" class="ui-select">${modeOptions[id].map(([value,label]) => `<option value="${escapeHtml(value)}">${escapeHtml(label)}</option>`).join('')}</select></div>`;
        if (id === 'secure-random-tool') form += `<div>${fieldLabel('Random bytes')}<input id="suggested-count" type="number" min="1" max="65536" value="32" class="ui-input"></div>`;
        if (id === 'lorem-data-generator' || id === 'test-data-generator') form += `<div>${fieldLabel('Number of records')}<input id="suggested-count" type="number" min="1" max="100" value="5" class="ui-input"></div>`;
      } else if (id === 'json-jwt-diff') {
        form += `<div class="grid-2">
          <div>${fieldLabel('First JSON or JWT')}<textarea id="suggested-a" rows="8" class="ui-textarea">{"name":"DevBox"}</textarea></div>
          <div>${fieldLabel('Second JSON or JWT')}<textarea id="suggested-b" rows="8" class="ui-textarea">{"name":"DevBox","version":1}</textarea></div>
        </div>`;
      } else if (id === 'timezone-meeting-planner') {
        form += `<div class="grid-3">
          <div>${fieldLabel('Date & Time')}<input id="suggested-input" type="datetime-local" value="${currentLocal}" class="ui-input"></div>
          <div>${fieldLabel('From Timezone')}<select id="suggested-from-zone" class="ui-select">${zonesMarkup(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC')}</select></div>
          <div>${fieldLabel('Compare With')}<select id="suggested-extra" class="ui-select" multiple size="5">${zoneList.filter(z => ['UTC','America/New_York','Europe/London','Asia/Tokyo','Asia/Kuala_Lumpur'].includes(z)).map(z => `<option value="${escapeHtml(z)}" selected>${escapeHtml(z)}</option>`).join('')}</select></div>
        </div>`;
      } else if (id === 'csv-column-transformer') {
        form += `<div>${fieldLabel('CSV data')}<textarea id="suggested-input" rows="9" class="ui-textarea">${escapeHtml(samples[id])}</textarea></div>
          <div class="grid-2">
            <div>${fieldLabel('Operation')}<select id="suggested-mode" class="ui-select">${modeOptions[id].map(([value,label]) => `<option value="${value}">${label}</option>`).join('')}</select></div>
            <div id="csv-operation-option">${fieldLabel('Operation value')}<input id="suggested-extra" type="text" value="name:full_name" class="ui-input"></div>
          </div>`;
      } else if (id === 'sql-orm-builder') {
        form += `<div class="grid-2">
          <div>${fieldLabel('ORM library')}<select id="suggested-mode" class="ui-select">${modeOptions[id].map(([value,label]) => `<option value="${value}">${label}</option>`).join('')}</select></div>
          <div>${fieldLabel('Table / Model')}<input id="suggested-input" type="text" value="users" class="ui-input"></div>
          <div>${fieldLabel('Columns (comma-separated)')}<input id="suggested-columns" type="text" value="id, name, email" class="ui-input"></div>
          <div>${fieldLabel('Where condition (optional)')}<input id="suggested-where" type="text" value="active = true" class="ui-input"></div>
          <div>${fieldLabel('Limit')}<input id="suggested-limit" type="number" min="1" max="10000" value="20" class="ui-input"></div>
        </div>`;
      } else if (id === 'cors-header-tester') {
        form += `<div class="grid-2">
          <div>${fieldLabel('Request Origin')}<input id="suggested-input" type="url" value="https://app.example.com" class="ui-input"></div>
          <div>${fieldLabel('Request Method')}<select id="suggested-extra" class="ui-select"><option>GET</option><option>POST</option><option>PUT</option><option>DELETE</option><option>OPTIONS</option></select></div>
          <div style="grid-column:1/-1;">${fieldLabel('Response Headers')}<textarea id="suggested-headers" rows="5" class="ui-textarea">Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST
Access-Control-Allow-Headers: Content-Type</textarea></div>
        </div>`;
      } else if (id === 'template-placeholder-generator') {
        form += `<div class="grid-2">
          <div>${fieldLabel('Template')}<textarea id="suggested-input" rows="8" class="ui-textarea">${escapeHtml(samples[id])}</textarea></div>
          <div>${fieldLabel('JSON values')}<textarea id="suggested-extra" rows="8" class="ui-textarea">{"name":"Ada","count":"42"}</textarea></div>
        </div>`;
      } else if (id === 'cookie-builder-decoder') {
        form += `<div>${fieldLabel(inputLabels[id])}<textarea id="suggested-input" rows="5" class="ui-textarea">${escapeHtml(samples[id])}</textarea></div>
          <div class="grid-2">
            <div>${fieldLabel('Action')}<select id="suggested-mode" class="ui-select">${modeOptions[id].map(([value,label]) => `<option value="${value}">${label}</option>`).join('')}</select></div>
            <div id="cookie-extra">${fieldLabel('Cookie attributes')}<input id="suggested-extra" type="text" value="Path=/; HttpOnly; Secure; SameSite=Lax" class="ui-input"></div>
          </div>`;
      } else {
        if (id === 'dns-record-lookup' || id === 'whois-lookup') {
          form += `<div>${fieldLabel(inputLabels[id])}<input id="suggested-input" type="text" value="example.com" class="ui-input"></div>`;
        } else if (!generatorTools.includes(id)) {
          const inputLabel = inputLabels[id] || 'Input';
          const defaultValue = samples[id] || '';
          const isSingleLine = ['hash-format-identifier','whois-lookup','redirect-url-analyzer','leap-year-calculator','shell-command-escape'].includes(id);
          const placeholder = {
            'certificate-decoder':'-----BEGIN CERTIFICATE-----',
            'csr-certificate-inspector':'-----BEGIN CERTIFICATE REQUEST-----',
            'pem-der-jwk-converter':'Paste a JWK JSON key or a PEM key block',
            'pgp-fingerprint':'-----BEGIN PGP PUBLIC KEY BLOCK-----',
            'ssl-certificate-checker':'example.com or paste a PEM certificate',
            'dns-record-lookup':'example.com',
            'whois-lookup':'example.com'
          }[id] || '';
          form += `<div>${fieldLabel(inputLabel)}${isSingleLine
            ? `<input id="suggested-input" type="text" value="${escapeHtml(defaultValue)}" placeholder="${escapeHtml(placeholder)}" class="ui-input">`
            : `<textarea id="suggested-input" rows="8" class="ui-textarea" spellcheck="false" placeholder="${escapeHtml(placeholder)}">${escapeHtml(defaultValue)}</textarea>`}</div>`;
        }
        if (modeOptions[id]?.length) {
          form += `<div>${fieldLabel('Format / action')}<select id="suggested-mode" class="ui-select">${modeOptions[id].map(([value,label]) => `<option value="${escapeHtml(value)}">${escapeHtml(label)}</option>`).join('')}</select></div>`;
        }
        if (id === 'json-schema-tool') {
          form += `<div id="schema-input" hidden>${fieldLabel('JSON Schema')}<textarea id="suggested-extra" rows="8" class="ui-textarea">{"type":"object","required":["name"],"properties":{"name":{"type":"string"}}}</textarea></div>`;
        }
        if (id === 'string-escape-tool') {
          form += `<div>${fieldLabel('Action')}<select id="suggested-action" class="ui-select"><option value="escape">Escape</option><option value="unescape">Unescape</option></select></div>`;
        }
        if (id === 'ssl-certificate-checker') {
          form += `<div style="font-size:12px;opacity:.72;">A static browser page cannot inspect a remote TLS handshake. Use the certificate transparency search for public certificate records, or paste a PEM certificate for local inspection.</div>`;
        }
        if (id === 'secure-random-tool') {
          form += `<div>${fieldLabel('Random bytes')}<input id="suggested-count" type="number" min="1" max="65536" value="32" class="ui-input"></div>`;
        }
      }

      mount.innerHTML = `
        <div class="tool-panel" style="display:flex;flex-direction:column;gap:14px;">
          ${form}
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="suggested-run" class="btn-pri">${generatorTools.includes(id) ? 'Generate' : 'Run'}</button>
            <button id="suggested-copy" class="btn-sec">Copy Output</button>
            <button id="suggested-clear" class="btn-sec">Clear</button>
          </div>
          <div id="suggested-out" role="status" aria-live="polite" style="min-height:80px;padding:14px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);font-family:ui-monospace,monospace;font-size:13px;white-space:pre-wrap;overflow:auto;"></div>
        </div>
      `;

      const mode = document.getElementById('suggested-mode');
      if (mode) {
        let previousModeValue = mode.value;
        const modeExamples = {
          'yaml-toml-validator': {
            yaml: 'name: devbox\nversion: 1',
            toml: 'name = "devbox"\nversion = 1'
          },
          'code-highlighter': {
            shell: 'echo "Hello, DevBox!"',
            sql: 'SELECT id, name FROM users WHERE active = true;',
            json: '{\n  "name": "DevBox",\n  "active": true\n}',
            html: '<main class="app">\n  <h1>Hello, DevBox!</h1>\n</main>',
            yaml: 'service:\n  name: devbox\n  replicas: 2',
            docker: 'FROM node:20-alpine\nWORKDIR /app\nCOPY . .\nCMD ["node", "server.js"]'
          },
          'log-timestamp-normalizer': {
            iso: '1700000000000',
            'epoch-ms': '2023-11-14T22:13:20Z',
            'epoch-sec': '2023-11-14T22:13:20Z'
          },
          'terraform-variable-formatter': {
            hcl: 'variable "region" {\n  type = string\n  default = "us-central1"\n}',
            json: '{"region":"us-central1","replicas":2}'
          },
          'markdown-table-generator': {
            csv: 'name,role\nAda,admin\nGrace,engineer',
            tsv: 'name\trole\nAda\tadmin\nGrace\tengineer',
            pipe: 'name|role\nAda|admin\nGrace|engineer'
          },
          'nginx-apache-parser': {
            nginx: 'server {\n  listen 80;\n  server_name example.com;\n  location / {\n    return 301 https://example.com$request_uri;\n  }\n}',
            apache: '<VirtualHost *:80>\n  ServerName example.com\n  Redirect permanent / https://example.com/\n</VirtualHost>'
          }
        };
        mode.addEventListener('change', () => {
          const priorModeValue = previousModeValue;
          const inputField = document.getElementById('suggested-input');
          const examples = modeExamples[id];
          if (inputField && examples && inputField.value === examples[priorModeValue]) {
            inputField.value = examples[mode.value] || '';
          }
          const schema = document.getElementById('schema-input');
          if (schema) schema.hidden = mode.value !== 'validate';
          const operation = document.getElementById('csv-operation-option');
          if (operation) {
            operation.hidden = mode.value === 'deduplicate';
            const value = document.getElementById('suggested-extra');
            const label = operation.querySelector('label');
            if (value) value.value = ({ rename:'name:full_name', reorder:'role,name,active', filter:'active:true' })[mode.value] || '';
            if (label) label.textContent = mode.value === 'rename' ? 'Existing:new column name' : mode.value === 'reorder' ? 'Desired column order' : 'Filter column:value';
          }
          const cookieExtra = document.getElementById('cookie-extra');
          if (cookieExtra) cookieExtra.hidden = mode.value !== 'build-set-cookie';
          if (id === 'cookie-builder-decoder') {
            const cookieExamples = {
              'parse-cookie': 'session=abc123; theme=dark',
              'parse-set-cookie': 'session=abc123; Path=/; HttpOnly; Secure; SameSite=Lax',
              'build-set-cookie': 'session=abc123'
            };
            const previousCookieExample = cookieExamples[priorModeValue];
            if (inputField && previousCookieExample && inputField.value === previousCookieExample) {
              inputField.value = cookieExamples[mode.value];
            }
          }
          previousModeValue = mode.value;
        });
        mode.dispatchEvent(new Event('change'));
      }
      const action = document.getElementById('suggested-action');
      if (action) {
        let previousAction = action.value;
        const escapeSample = samples[id];
        const escapedSample = JSON.stringify(escapeSample);
        action.addEventListener('change', () => {
          const inputField = document.getElementById('suggested-input');
          if (inputField && inputField.value === (previousAction === 'escape' ? escapeSample : escapedSample)) {
            inputField.value = action.value === 'escape' ? escapeSample : escapedSample;
          }
          previousAction = action.value;
        });
        const unescapeOption = action.querySelector('option[value="unescape"]');
        const updateActionOptions = () => {
          const shellMode = document.getElementById('suggested-mode')?.value === 'shell';
          if (unescapeOption) unescapeOption.disabled = shellMode;
          if (shellMode && action.value === 'unescape') {
            const inputField = document.getElementById('suggested-input');
            if (inputField?.value === escapedSample) inputField.value = escapeSample;
            action.value = 'escape';
            previousAction = 'escape';
          }
        };
        document.getElementById('suggested-mode')?.addEventListener('change', updateActionOptions);
        updateActionOptions();
      }

      const out = document.getElementById('suggested-out');
      const input = () => document.getElementById('suggested-input')?.value || '';
      const extra = () => document.getElementById('suggested-extra')?.value || '';
      const selected = () => document.getElementById('suggested-mode')?.value || 'default';

      async function run() {
        const text = input();
        let result = '';
        out.style.color = '';
        try {
          switch (id) {
            case 'json-schema-tool': {
              const value = JSON.parse(text || '{}');
              if (selected() === 'validate') {
                const schema = JSON.parse(extra());
                const errors = validateJsonSchema(value, schema);
                result = errors.length ? `Invalid:\n${errors.map(error => `• ${error}`).join('\n')}` : 'Valid: instance matches the supported JSON Schema constraints.';
              } else result = JSON.stringify(inferJsonSchema(value), null, 2);
              break;
            }
            case 'json-jwt-diff': {
              const parse = value => {
                try { return value.includes('.') ? decodeJwtText(value).payload : JSON.parse(value); }
                catch (err) { throw new Error(err.message); }
              };
              const a = parse(document.getElementById('suggested-a').value);
              const b = parse(document.getElementById('suggested-b').value);
              const differences = jsonDiff(a, b);
              result = differences.length ? differences.join('\n') : 'No differences';
              break;
            }
            case 'yaml-toml-validator': {
              const errors = [];
              if (!text.trim()) throw new Error('Paste a YAML or TOML document first.');
              if (selected() === 'toml') {
                let section = '';
                text.split(/\r?\n/).forEach((raw, index) => {
                  const line = raw.trim();
                  if (!line || line.startsWith('#')) return;
                  if (/^\[[^[\]]+\]$/.test(line)) { section = line; return; }
                  if (!/^[\w.-]+\s*=/.test(line)) errors.push(`Line ${index + 1}: expected key = value${section ? ` inside ${section}` : ''}.`);
                  else if (line.endsWith('=')) errors.push(`Line ${index + 1}: missing value.`);
                });
              } else {
                let previousIndent = 0;
                text.split(/\r?\n/).forEach((raw, index) => {
                  if (!raw.trim() || raw.trimStart().startsWith('#') || raw.trim() === '---' || raw.trim() === '...') return;
                  if (raw.includes('\t')) errors.push(`Line ${index + 1}: tabs are not allowed for YAML indentation.`);
                  const indent = raw.length - raw.trimStart().length;
                  if (indent % 2 !== 0) errors.push(`Line ${index + 1}: indentation should use pairs of spaces.`);
                  if (indent > previousIndent + 2) errors.push(`Line ${index + 1}: indentation jumps more than one level.`);
                  previousIndent = indent;
                  const line = raw.trim();
                  if (!/^(?:-\s|[?]|[|>])/.test(line) && !/^[^:#][^:]*:\s*(?:.*)?$/.test(line) && !/^[{}[\],&*!|>]/.test(line)) {
                    errors.push(`Line ${index + 1}: expected a YAML key/value or list item.`);
                  }
                  if (/(^|:\s*)['"][^'"]*$/.test(line)) errors.push(`Line ${index + 1}: unclosed quoted value.`);
                });
              }
              result = errors.length
                ? `Possible syntax issues:\n${errors.join('\n')}\n\nThis lightweight checker covers common YAML/TOML syntax, not every specification feature.`
                : `Basic ${selected().toUpperCase()} syntax checks passed.\n\nNote: advanced tags, anchors, multiline scalar semantics, and TOML edge cases are not fully parsed.`;
              break;
            }
            case 'docker-compose-validator': {
              if (!text.trim()) throw new Error('Paste a Compose YAML document first.');
              const problems = [];
              if (!/^\s*services\s*:/m.test(text)) problems.push('Missing top-level services: section.');
              if (/^\s*version\s*:/m.test(text)) problems.push('The top-level version field is deprecated in current Compose.');
              if (/\t/.test(text)) problems.push('Tabs found; YAML indentation should use spaces.');
              const serviceLines = [...text.matchAll(/^\s{2}([A-Za-z0-9_.-]+):\s*$/gm)].map(match => match[1]);
              if (/^\s*services\s*:/m.test(text) && serviceLines.length === 0) problems.push('No service definitions found below services:.');
              if (/\bdepends_on:\s*\n\s+-/.test(text)) problems.push('List-form depends_on does not express health/readiness conditions.');
              result = problems.length ? problems.map(problem => `• ${problem}`).join('\n') : `Compose structure looks plausible.\nServices detected: ${serviceLines.join(', ') || '(none)'}\n\nThis is a structural check, not the Docker Compose schema validator.`;
              break;
            }
            case 'kubernetes-yaml-linter': {
              if (!text.trim()) throw new Error('Paste a Kubernetes YAML manifest first.');
              const problems = [];
              for (const key of ['apiVersion', 'kind', 'metadata']) if (!new RegExp(`^${key}:\\s*\\S`, 'm').test(text)) problems.push(`Missing or empty ${key}.`);
              const kind = (text.match(/^kind:\s*(.+)$/m) || [])[1]?.trim();
              if (kind && ['Deployment','StatefulSet','DaemonSet','Job','CronJob'].includes(kind) && !/^spec:\s*$/m.test(text)) problems.push(`${kind} manifest is missing spec:.`);
              if (/\t/.test(text)) problems.push('Tabs found; YAML indentation should use spaces.');
              result = problems.length ? problems.map(problem => `• ${problem}`).join('\n') : `Required manifest fields found (${kind || 'resource'}).\n\nThis is a structural check, not full Kubernetes API schema validation.`;
              break;
            }
            case 'dockerfile-linter': {
              if (!text.trim()) throw new Error('Paste a Dockerfile first.');
              const problems = [];
              const instructions = text.split(/\r?\n/).map(line => line.trim()).filter(line => line && !line.startsWith('#'));
              if (!instructions.some(line => /^FROM\s+/i.test(line))) problems.push('No FROM instruction found.');
              if (/^FROM\s+\S+:latest\b/im.test(text)) problems.push('Avoid the floating :latest tag for reproducible builds.');
              if (/^ADD\s+/im.test(text)) problems.push('Prefer COPY unless ADD archive extraction or URL behavior is needed.');
              if (/^RUN\s+.*\bapt-get\s+install\b/im.test(text) && !/^RUN\s+.*apt-get\s+install.*--no-install-recommends/im.test(text)) problems.push('Consider --no-install-recommends with apt-get install.');
              if (!/^USER\s+/im.test(text)) problems.push('No USER instruction: the container may run as root.');
              if (!/^HEALTHCHECK\s+/im.test(text)) problems.push('No HEALTHCHECK instruction found (optional for some workloads).');
              const valid = new Set(['FROM','RUN','CMD','LABEL','EXPOSE','ENV','ADD','COPY','ENTRYPOINT','VOLUME','USER','WORKDIR','ARG','ONBUILD','STOPSIGNAL','HEALTHCHECK','SHELL']);
              for (const [index, line] of instructions.entries()) {
                const instruction = line.split(/\s/, 1)[0].toUpperCase();
                if (!valid.has(instruction)) problems.push(`Line ${index + 1}: unknown instruction ${instruction}.`);
              }
              result = problems.length ? problems.map(problem => `• ${problem}`).join('\n') : 'No common Dockerfile issues detected.';
              break;
            }
            case 'systemd-unit-parser': {
              if (!text.trim()) throw new Error('Paste a systemd unit file first.');
              const sections = [];
              const directives = [];
              const problems = [];
              let current = '';
              text.split(/\r?\n/).forEach((raw, index) => {
                const line = raw.trim();
                if (!line || line.startsWith('#') || line.startsWith(';')) return;
                const section = line.match(/^\[([^\]]+)\]$/);
                if (section) { current = section[1]; sections.push(current); return; }
                if (!current) problems.push(`Line ${index + 1}: directive appears before any section.`);
                else if (!/^[\w.-]+\s*=/.test(line)) problems.push(`Line ${index + 1}: expected a key=value directive.`);
                else directives.push(`${current}.${line.slice(0, line.indexOf('=')).trim()}`);
              });
              if (!sections.length) problems.push('No [Unit], [Service], or [Install] section found.');
              result = `${problems.length ? `${problems.join('\n')}\n\n` : ''}Sections: ${[...new Set(sections)].join(', ') || '(none)'}\nDirectives parsed: ${directives.length}\n${directives.slice(0, 30).join('\n')}`;
              break;
            }
            case 'nginx-apache-parser': {
              if (!text.trim()) throw new Error('Paste a server configuration first.');
              const problems = [];
              if (selected() === 'nginx') {
                const braces = (text.match(/{/g) || []).length - (text.match(/}/g) || []).length;
                if (braces !== 0) problems.push(`Unbalanced braces (${braces > 0 ? 'missing }' : 'extra }'}).`);
                if (!/^\s*server\s*\{/m.test(text)) problems.push('No server { } block detected.');
                const locations = [...text.matchAll(/^\s*location\s+([^\s{]+)/gm)].map(m => m[1]);
                const redirects = [...text.matchAll(/^\s*return\s+(?:301|302|307|308)\s+([^;]+);/gm)].map(m => m[1]);
                result = `${problems.length ? `${problems.join('\n')}\n\n` : ''}Nginx server blocks: ${(text.match(/^\s*server\s*\{/gm) || []).length}\nLocations: ${locations.join(', ') || '(none)'}\nRedirect targets: ${redirects.join(', ') || '(none)'}\n\nRun nginx -t for authoritative validation.`;
              } else {
                const blocks = [...text.matchAll(/<VirtualHost\b([^>]*)>/gi)].map(m => m[1].trim());
                if ((text.match(/<VirtualHost\b/gi) || []).length !== (text.match(/<\/VirtualHost>/gi) || []).length) problems.push('VirtualHost opening and closing tags do not match.');
                const redirects = [...text.matchAll(/^\s*Redirect(?:Match)?\s+\S+\s+(\S+)/gim)].map(m => m[1]);
                result = `${problems.length ? `${problems.join('\n')}\n\n` : ''}VirtualHost blocks: ${blocks.join(', ') || '(none)'}\nRedirect targets: ${redirects.join(', ') || '(none)'}\n\nRun apachectl configtest for authoritative validation.`;
              }
              break;
            }
            case 'terraform-variable-formatter': {
              if (!text.trim()) throw new Error('Paste variable declarations or a JSON variables object.');
              if (selected() === 'json') {
                const values = JSON.parse(text);
                if (!values || typeof values !== 'object' || Array.isArray(values)) throw new Error('JSON input must be an object of variables.');
                result = Object.entries(values).map(([name,value]) => `variable "${name}" {\n  type    = ${Array.isArray(value) ? 'list(any)' : value === null ? 'any' : typeof value === 'object' ? 'map(any)' : typeof value}\n  default = ${JSON.stringify(value)}\n}`).join('\n\n');
              } else {
                const names = [...text.matchAll(/variable\s+"([^"]+)"\s*\{/g)].map(match => match[1]);
                const braces = (text.match(/\{/g) || []).length - (text.match(/\}/g) || []).length;
                result = `${braces === 0 ? 'Balanced braces.' : `Unbalanced braces (${braces > 0 ? 'missing }' : 'extra }'}).`}\nVariables found: ${names.join(', ') || '(none)'}\n\nFor HCL syntax validation, use terraform validate in the project directory.`;
              }
              break;
            }
            case 'sql-orm-builder': {
              const model = text.trim();
              if (!/^[A-Za-z_$][\w$]*$/.test(model)) throw new Error('Use a valid model/table identifier such as users.');
              const columns = (document.getElementById('suggested-columns').value || '*').split(',').map(v => v.trim()).filter(Boolean);
              if (columns.some(column => !/^[A-Za-z_$][\w$]*$/.test(column))) throw new Error('Columns must be simple identifiers separated by commas.');
              const limit = Number(document.getElementById('suggested-limit').value);
              if (!Number.isInteger(limit) || limit < 1 || limit > 10000) throw new Error('Limit must be between 1 and 10,000.');
              const whereText = document.getElementById('suggested-where').value.trim();
              let condition = null;
              if (whereText) {
                const match = whereText.match(/^([A-Za-z_$][\w$]*)\s*(=|!=|>=|<=|>|<)\s*(.+)$/);
                if (!match) throw new Error('Use a simple condition such as status = active.');
                const [, key, operator, raw] = match;
                const value = /^(true|false|null)$/i.test(raw) ? JSON.parse(raw.toLowerCase())
                  : /^-?\d+(?:\.\d+)?$/.test(raw) ? Number(raw)
                  : raw.replace(/^['"]|['"]$/g, '');
                condition = { key, operator, value };
              }
              const select = columns.includes('*') ? '*' : columns.map(c => `${c}: true`).join(', ');
              const whereValue = condition
                ? `${condition.key}: ${condition.operator === '=' ? JSON.stringify(condition.value) : `{ ${({ '!=':'not', '>':'gt', '>=':'gte', '<':'lt', '<=':'lte' })[condition.operator]}: ${JSON.stringify(condition.value)} }`}`
                : '';
              if (selected() === 'prisma') {
                result = `const rows = await prisma.${model}.findMany({\n  ${columns.includes('*') ? '' : `select: { ${select} },\n  `}${condition ? `where: { ${whereValue} },\n  ` : ''}take: ${limit},\n});`;
              } else if (selected() === 'drizzle') {
                result = `const rows = await db.select(${columns.includes('*') ? '' : `{ ${columns.map(c => `${c}: ${model}.${c}`).join(', ')} }`}).from(${model})` +
                  (condition ? `\n  .where(${({ '=':`eq(${model}.${condition.key}, ${JSON.stringify(condition.value)})`, '!=':`ne(${model}.${condition.key}, ${JSON.stringify(condition.value)})`, '>':`gt(${model}.${condition.key}, ${JSON.stringify(condition.value)})`, '>=':`gte(${model}.${condition.key}, ${JSON.stringify(condition.value)})`, '<':`lt(${model}.${condition.key}, ${JSON.stringify(condition.value)})`, '<=':`lte(${model}.${condition.key}, ${JSON.stringify(condition.value)})` })[condition.operator]})` : '') +
                  `\n  .limit(${limit});`;
              } else {
                result = `const rows = await ${model[0].toUpperCase()+model.slice(1)}.findAll({\n  ${columns.includes('*') ? '' : `attributes: ${JSON.stringify(columns)},\n  `}${condition ? `where: { ${condition.key}: ${condition.operator === '=' ? JSON.stringify(condition.value) : `{ [Op.${({ '!=':'ne', '>':'gt', '>=':'gte', '<':'lt', '<=':'lte' })[condition.operator]}]: ${JSON.stringify(condition.value)} }`} },\n  ` : ''}limit: ${limit},\n});`;
              }
              break;
            }
            case 'code-highlighter': {
              const language = selected();
              const keywords = {
                shell: new Set(['if','then','else','elif','fi','for','while','do','done','case','esac','in','function','export','local','readonly','return','exit']),
                sql: new Set(['select','from','where','insert','into','update','delete','create','table','join','on','as','and','or','order','by','limit','group','having','null','true','false']),
                json: new Set(['true','false','null']),
                html: new Set([]),
                yaml: new Set(['true','false','null','yes','no']),
                docker: new Set(['from','run','copy','add','cmd','entrypoint','env','arg','workdir','user','expose','volume','healthcheck','shell','label'])
              }[language] || new Set();
              const tokenPattern = /(<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|--[^\n]*|\/\/[^\n]*|#[^\n]*|<\/?[A-Za-z][\w:-]*|^[ \t]*[A-Za-z_][\w-]*(?=\s*:)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|function|return|if|else|for|while|class|new|true|false|null|undefined|FROM|WHERE|SELECT|INSERT|UPDATE|DELETE|CREATE|ARG|RUN|COPY|ENV|INTO|JOIN|ON|AS|AND|OR|ORDER|BY|LIMIT|GROUP|HAVING|THEN|FI|DO|DONE|EXPORT|WORKDIR|USER|CMD|ENTRYPOINT|EXPOSE)\b|\b\d+(?:\.\d+)?\b)/gim;
              const rendered = text.split(tokenPattern).map(token => {
                if (!token) return '';
                const escaped = escapeHtml(token);
                let color = '';
                if ((language === 'sql' && (/^(--|\/\*)/.test(token))) ||
                    (['shell','yaml','docker'].includes(language) && token.trimStart().startsWith('#')) ||
                    (language === 'html' && token.startsWith('<!--'))) color = '#94a3b8';
                else if (language === 'html' && /^<\/?[A-Za-z]/.test(token)) color = '#60a5fa';
                else if (language === 'yaml' && /^[ \t]*[A-Za-z_][\w-]*$/.test(token)) color = '#60a5fa';
                else if (/^(["'`])/.test(token)) color = '#fbbf24';
                else if (/^\d/.test(token)) color = '#c084fc';
                else if (keywords.has(token.toLowerCase())) color = '#60a5fa';
                return color ? `<span style="color:${color}">${escaped}</span>` : escaped;
              }).join('');
              out.innerHTML = `<div style="font-size:11px;opacity:.65;margin-bottom:8px;">${escapeHtml(language.toUpperCase())} · local syntax coloring</div><pre style="margin:0;white-space:pre-wrap;"><code>${rendered}</code></pre>`;
              return;
            }
            case 'regex-builder': {
              const patterns = {
                email: '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}',
                url: 'https?://[^\\s]+',
                ipv4: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b',
                date: '\\b\\d{4}-\\d{2}-\\d{2}\\b',
                hex: '\\b(?:0x)?[0-9A-Fa-f]+\\b'
              };
              const pattern = patterns[selected()];
              const matches = [...text.matchAll(new RegExp(pattern, 'g'))].map(match => `${match[0]} (index ${match.index})`);
              result = `Pattern:\n/${pattern}/g\n\nMatches (${matches.length}):\n${matches.join('\n') || '(none)'}`;
              break;
            }
            case 'unicode-inspector': {
              const chars = [];
              for (let i = 0; i < text.length;) {
                const cp = text.codePointAt(i);
                const char = String.fromCodePoint(cp);
                const suspicious = /[\u0000-\u001f\u007f-\u009f\u00ad\u034f\u061c\u115f-\u1160\u17b4-\u17b5\u180e\u200b-\u200f\u202a-\u202e\u2060-\u206f\u3164\ufeff\uffa0]/u.test(char);
                if (suspicious || cp > 0x7e) {
                  const label = cp === 0x20 ? 'SPACE' : cp === 0x09 ? 'TAB' : cp === 0x0a ? 'LINE FEED' : cp === 0x0d ? 'CARRIAGE RETURN' : char;
                  chars.push(`U+${cp.toString(16).toUpperCase().padStart(4,'0')}  ${label}  ${suspicious ? '[invisible/control; review carefully]' : '[non-ASCII]'}`);
                }
                i += char.length;
              }
              result = chars.length ? `Suspicious or non-ASCII code points (${chars.length}):\n${chars.join('\n')}` : 'No non-ASCII, control, or common invisible characters found.';
              break;
            }
            case 'env-converter': {
              const obj = {};
              if (text.trim().startsWith('{')) {
                const parsed = JSON.parse(text);
                if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Provide a JSON object or KEY=value lines.');
                Object.assign(obj, parsed);
              } else {
                text.split(/\r?\n/).forEach((raw, index) => {
                  const line = raw.trim();
                  if (!line || line.startsWith('#') || line.startsWith('export ')) {
                    if (line.startsWith('export ')) {
                      const assignment = line.slice(7);
                      const equals = assignment.indexOf('=');
                      if (equals > 0) obj[assignment.slice(0, equals).trim()] = assignment.slice(equals + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
                    }
                    return;
                  }
                  const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
                  if (!match) throw new Error(`Line ${index + 1}: expected KEY=value.`);
                  obj[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
                });
              }
              for (const key of Object.keys(obj)) if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) throw new Error(`Invalid environment variable name: ${key}`);
              const modeName = selected();
              result = modeName === 'json' ? JSON.stringify(obj, null, 2)
                : modeName === 'shell' ? Object.entries(obj).map(([k,v]) => `export ${k}=${JSON.stringify(String(v))}`).join('\n')
                : modeName === 'yaml' ? Object.entries(obj).map(([k,v]) => `${k}: ${JSON.stringify(v)}`).join('\n')
                : modeName === 'docker' ? Object.entries(obj).map(([k,v]) => `ENV ${k}=${String(v).replace(/[\r\n]/g, '')}`).join('\n')
                : Object.entries(obj).map(([k,v]) => `${k}=${String(v).replace(/\n/g, '\\n')}`).join('\n');
              break;
            }
            case 'string-escape-tool': {
              const modeName = selected();
              const action = document.getElementById('suggested-action').value;
              if (action === 'unescape') {
                if (modeName === 'json' || modeName === 'javascript') result = JSON.parse(text);
                else if (modeName === 'python') {
                  const quoted = text.trim().replace(/^[rRuUbBfF]*(['"])/, '"').replace(/(['"])$/, '"');
                  result = JSON.parse(quoted.replace(/\\'/g, "'"));
                } else throw new Error('Shell unescaping is intentionally not supported because shell parsing can execute substitutions.');
              } else if (modeName === 'json' || modeName === 'javascript') result = JSON.stringify(text);
              else if (modeName === 'python') result = JSON.stringify(text).replace(/\\u([0-9a-f]{4})/gi, '\\u$1');
              else result = "'" + text.replace(/'/g, "'\"'\"'") + "'";
              break;
            }
            case 'certificate-decoder':
              if (!text.trim()) throw new Error('Paste a PEM X.509 certificate first.');
              result = await formatCertificateDetails(parsePemCertificate(text));
              break;
            case 'csr-certificate-inspector': {
              const block = text.match(/-----BEGIN CERTIFICATE REQUEST-----([\s\S]*?)-----END CERTIFICATE REQUEST-----/);
              if (!block) throw new Error('Paste a complete CERTIFICATE REQUEST PEM block.');
              const der = base64ToBytes(block[1].replace(/\s/g, ''));
              const root = derChildren(readDerNode(der));
              const requestInfo = derChildren(root[0]);
              if (!requestInfo[1] || !requestInfo[2]) throw new Error('Malformed PKCS#10 request.');
              const subject = derDistinguishedName(requestInfo[1]);
              const publicKeyInfo = derChildren(requestInfo[2]);
              const publicKeyOid = derChildren(publicKeyInfo[0])[0];
              const fingerprint = bytesToHex(new Uint8Array(await crypto.subtle.digest('SHA-256', der)));
              result = `Subject: ${subject}\nPublic key algorithm OID: ${publicKeyOid ? derOid(publicKeyOid) : 'unknown'}\nRequest signature present: ${Boolean(root[2])}\nRequest SHA-256 fingerprint: ${fingerprint}\n\nCSR does not prove that a certificate has been issued or trusted.`;
              break;
            }
            case 'pem-der-jwk-converter': {
              if (selected() === 'jwk-to-pem') {
                let jwk;
                try { jwk = JSON.parse(text); } catch { throw new Error('Paste a valid RSA or EC JWK JSON object.'); }
                if (!jwk || typeof jwk !== 'object' || !['RSA','EC'].includes(jwk.kty)) throw new Error('Only RSA and EC JWK keys can be exported to PEM. Symmetric keys cannot be represented as public-key PEM.');
                const material = jwk.kty === 'RSA'
                  ? Object.fromEntries(['kty','n','e','d','p','q','dp','dq','qi'].filter(key=>jwk[key] !== undefined).map(key=>[key,jwk[key]]))
                  : Object.fromEntries(['kty','crv','x','y','d'].filter(key=>jwk[key] !== undefined).map(key=>[key,jwk[key]]));
                const isPrivate = Boolean(material.d);
                const algorithm = jwk.kty === 'RSA'
                  ? { name: 'RSA-OAEP', hash: 'SHA-256' }
                  : { name: 'ECDSA', namedCurve: jwk.crv };
                const key = await crypto.subtle.importKey('jwk', material, algorithm, true, [isPrivate ? (jwk.kty === 'RSA' ? 'decrypt' : 'sign') : (jwk.kty === 'RSA' ? 'encrypt' : 'verify')]);
                const format = isPrivate ? 'pkcs8' : 'spki';
                const pemLabel = isPrivate ? 'PRIVATE KEY' : 'PUBLIC KEY';
                result = pemEncode(pemLabel, await crypto.subtle.exportKey(format, key));
              } else {
                const pem = text.match(/-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END \1-----/);
                if (!pem) throw new Error('Paste a complete PEM block to inspect.');
                const der = base64ToBytes(pem[2].replace(/\s/g, ''));
                const fingerprint = bytesToHex(new Uint8Array(await crypto.subtle.digest('SHA-256', der)));
                if (pem[1] === 'CERTIFICATE') result = await formatCertificateDetails(parsePemCertificate(text));
                else result = `PEM type: ${pem[1]}\nDER length: ${der.length.toLocaleString()} bytes\nSHA-256 fingerprint: ${fingerprint}\n\nTo export a key, provide a JWK and select JWK → PEM.`;
              }
              break;
            }
            case 'pgp-fingerprint': {
              const block = text.match(/-----BEGIN PGP PUBLIC KEY BLOCK-----([\s\S]*?)-----END PGP PUBLIC KEY BLOCK-----/);
              if (!block) throw new Error('Paste a complete armored PGP PUBLIC KEY BLOCK.');
              const body = block[1].replace(/^[ \t]*[A-Za-z-]+:.*(?:\r?\n|$)/gm,'').replace(/^=[A-Za-z0-9+/]{4}\s*$/gm,'').replace(/\s/g,'');
              const packets = parseOpenPgpPackets(base64ToBytes(body));
              const keyPacket = packets.find(packet => packet.tag === 6);
              if (!keyPacket) throw new Error('No primary public-key packet found in this armor block.');
              const version = keyPacket.body[0];
              let fingerprintInput;
              let hashAlgorithm;
              if (version === 4 && keyPacket.body.length <= 65535) {
                fingerprintInput = new Uint8Array([0x99, keyPacket.body.length >> 8, keyPacket.body.length & 255, ...keyPacket.body]);
                hashAlgorithm = 'SHA-1';
              } else if (version === 5 || version === 6) {
                const prefix = version === 5 ? 0x9a : 0x9b;
                const length = keyPacket.body.length;
                fingerprintInput = new Uint8Array([prefix, length >>> 24, length >>> 16, length >>> 8, length, ...keyPacket.body]);
                hashAlgorithm = 'SHA-256';
              } else throw new Error(`Unsupported OpenPGP key version ${version}.`);
              const fingerprint = new Uint8Array(await crypto.subtle.digest(hashAlgorithm, fingerprintInput));
              const fingerprintHex = bytesToHex(fingerprint).toUpperCase();
              result = `OpenPGP version: ${version}\nFingerprint (${hashAlgorithm}): ${fingerprintHex.match(/.{1,4}/g).join(' ')}\nKey ID: ${fingerprintHex.slice(-16)}\nPublic-key packet bytes: ${keyPacket.body.length}`;
              break;
            }
            case 'entropy-analyzer': {
              const entropy = shannonEntropy(text);
              const pool = new Set(text).size;
              result = `Length: ${text.length}\nUnique characters: ${pool}\nShannon entropy: ${entropy.toFixed(4)} bits/character\nEstimated combinations for this exact length: 2^${(entropy * text.length).toFixed(1)}\n\nThis is a rough statistical estimate, not a password-strength guarantee.`;
              break;
            }
            case 'secret-exposure-scanner': {
              const patterns = [
                [/-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/, 'Private key block'],
                [/gh[pousr]_[A-Za-z0-9]{20,}/, 'GitHub token'],
                [/AKIA[0-9A-Z]{16}/, 'AWS access key'],
                /(api[_-]?key|secret|password|authorization)[\"']?\s*[:=]\s*[\"']?[A-Za-z0-9/+=_.-]{8,}/i
              ];
              const hits = patterns.map(p => p instanceof Array ? p : [p,'Credential assignment']).filter(([pattern]) => pattern.test(text)).map(([,label]) => label);
              result = hits.length ? `Potential exposures:\n${[...new Set(hits)].join('\n')}` : 'No common credential patterns found.';
              break;
            }
            case 'hash-format-identifier': {
              let kind = 'Unknown';
              if (/^\$2[ayb]\$/.test(text)) kind = 'bcrypt';
              else if (/^[a-f0-9]{32}$/i.test(text)) kind = 'MD5 or NTLM';
              else if (/^[a-f0-9]{40}$/i.test(text)) kind = 'SHA-1';
              else if (/^[a-f0-9]{64}$/i.test(text)) kind = 'SHA-256';
              else if (/^\$6\$/.test(text)) kind = 'SHA-512 crypt';
              else if (/^[a-f0-9]{128}$/i.test(text)) kind = 'SHA-512';
              result = `Likely format: ${kind}\nLength: ${text.length}`;
              break;
            }
            case 'secure-random-tool': {
              const count = Number(document.getElementById('suggested-count').value);
              if (!Number.isInteger(count) || count < 1 || count > 65536) throw new Error('Choose between 1 and 65,536 random bytes.');
              const bytes = crypto.getRandomValues(new Uint8Array(count));
              const modeName = selected();
              result = modeName === 'hex' ? bytesToHex(bytes)
                : modeName === 'base64' ? bytesToBase64(bytes)
                : Array.from(bytes).join(' ');
              break;
            }
            case 'dns-record-lookup': {
              const host = text.trim();
              const type = document.getElementById('suggested-mode')?.value || 'A';
              const response = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(host)}&type=${encodeURIComponent(type)}`, { headers: { accept: 'application/dns-json' } });
              if (!response.ok) throw new Error(`DNS query failed: ${response.status}`);
              const data = await response.json();
              result = JSON.stringify({ Status: data.Status, Answer: data.Answer || [] }, null, 2);
              break;
            }
            case 'whois-lookup': {
              const target = text.trim();
              const response = await fetch(`https://rdap.org/${/^[0-9.]+$/.test(target) ? 'ip' : 'domain'}/${encodeURIComponent(target)}`);
              if (!response.ok) throw new Error(`RDAP lookup failed: ${response.status}`);
              result = JSON.stringify(await response.json(), null, 2);
              break;
            }
            case 'ssl-certificate-checker': {
              if (selected() === 'transparency') {
                const host = text.trim().replace(/^https?:\/\//i, '').split(/[/?#]/)[0];
                if (!/^(?=.{1,253}$)[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/i.test(host)) throw new Error('Enter a valid hostname, such as example.com.');
                const response = await fetch(`https://crt.sh/?output=json&q=${encodeURIComponent(host)}`);
                if (!response.ok) throw new Error(`Certificate transparency search failed (${response.status}).`);
                const certificates = await response.json();
                result = certificates.length
                  ? `Public certificate records for ${host} (latest ${Math.min(certificates.length, 20)}):\n` +
                    certificates.slice(0, 20).map(cert => `${cert.not_before} – ${cert.not_after}\n${cert.common_name || cert.name_value}\nIssuer: ${cert.issuer_name}`).join('\n\n')
                  : `No public certificate records returned for ${host}.`;
              } else if (text.includes('BEGIN CERTIFICATE')) {
                const certificate = parsePemCertificate(text);
                result = formatCertificateDetails(certificate);
              } else {
                throw new Error('Paste a PEM certificate or choose “Search certificate transparency” and enter a hostname. A static page cannot inspect a live TLS handshake.');
              }
              break;
            }
            case 'http-header-analyzer': {
              const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
              const status = lines.find(line => /^HTTP\/\d(?:\.\d)?\s+\d{3}/i.test(line)) || '';
              const headers = new Map();
              for (const line of lines) {
                const separator = line.indexOf(':');
                if (separator <= 0) continue;
                const key = line.slice(0, separator).trim().toLowerCase();
                const value = line.slice(separator + 1).trim();
                headers.set(key, [...(headers.get(key) || []), value]);
              }
              if (!headers.size) throw new Error('Paste an HTTP status line and one or more Name: value headers.');
              const securityHeaders = ['strict-transport-security','content-security-policy','x-content-type-options','x-frame-options','referrer-policy','permissions-policy'];
              const security = securityHeaders.map(name => `${headers.has(name) ? '✓' : '⚠'} ${name}${headers.has(name) ? `: ${headers.get(name).join(', ')}` : ': not present'}`);
              const summary = [
                status || 'Status line: not provided',
                `Content-Type: ${headers.get('content-type')?.join(', ') || '(not set)'}`,
                `Cache-Control: ${headers.get('cache-control')?.join(', ') || '(not set)'}`,
                `Content-Length: ${headers.get('content-length')?.join(', ') || '(not set)'}`,
                ...security,
                '\nParsed headers:',
                ...[...headers].map(([key, values]) => `${key}: ${values.join(', ')}`)
              ];
              result = summary.join('\n');
              break;
            }
            case 'cookie-builder-decoder': {
              if (selected() === 'build-set-cookie') {
                const match = text.trim().match(/^([!#$%&'*+.^_`|~0-9A-Za-z-]+)=([^;\r\n]*)$/);
                if (!match) throw new Error('Enter a cookie as name=value before adding attributes.');
                result = `${match[1]}=${encodeURIComponent(match[2])}${extra().trim() ? `; ${extra().trim().replace(/^[; ]+/, '')}` : ''}`;
              } else {
                const setCookie = selected() === 'parse-set-cookie';
                const segments = text.trim().split(/;\s*/);
                const first = segments.shift() || '';
                const separator = first.indexOf('=');
                if (separator < 1) throw new Error('Header must start with name=value.');
                const name = first.slice(0, separator).trim();
                let value;
                try { value = decodeURIComponent(first.slice(separator + 1).trim()); }
                catch { value = first.slice(separator + 1).trim(); }
                const attributes = segments.map(segment => {
                  const at = segment.indexOf('=');
                  return at < 0 ? `${segment.trim()}: enabled` : `${segment.slice(0, at).trim()}: ${segment.slice(at + 1).trim()}`;
                });
                result = `Cookie name: ${name}\nValue: ${value}${setCookie ? `\nSet-Cookie attributes:\n${attributes.join('\n') || '(none)'}` : `\nCookie pairs parsed: ${1 + segments.length}`}`;
              }
              break;
            }
            case 'webhook-formatter': {
              try { result = JSON.stringify(JSON.parse(text), null, 2); }
              catch { throw new Error('Payload is not valid JSON.'); }
              break;
            }
            case 'cors-header-tester': {
              const origin = text.trim();
              let parsedOrigin;
              try { parsedOrigin = new URL(origin); } catch { throw new Error('Enter a valid request origin URL.'); }
              const headers = new Map(document.getElementById('suggested-headers').value.split(/\r?\n/).map(line => {
                const index = line.indexOf(':');
                return index > 0 ? [line.slice(0,index).trim().toLowerCase(), line.slice(index+1).trim()] : ['', ''];
              }).filter(([key]) => key));
              const allowOrigin = headers.get('access-control-allow-origin');
              const methods = (headers.get('access-control-allow-methods') || '').split(',').map(value => value.trim().toUpperCase());
              const method = extra().toUpperCase();
              const originAllowed = allowOrigin === '*' || allowOrigin === origin || allowOrigin === `${parsedOrigin.origin}/`;
              const methodAllowed = method === 'OPTIONS' || !methods.length || methods.includes(method);
              result = `Origin: ${originAllowed ? 'allowed' : 'not allowed'}${allowOrigin ? ` (Access-Control-Allow-Origin: ${allowOrigin})` : ' (header missing)'}\nMethod ${method}: ${methodAllowed ? 'allowed' : 'not listed in Access-Control-Allow-Methods'}\nCredentials: ${headers.get('access-control-allow-credentials') === 'true' ? 'enabled' : 'not enabled'}\n\nNote: this evaluates pasted response headers; it does not send a CORS preflight request.`;
              break;
            }
            case 'redirect-url-analyzer': {
              const inspect = value => {
                const url = new URL(value);
                const findings = [];
                if (url.protocol !== 'https:') findings.push('Not HTTPS');
                if (url.username || url.password) findings.push('Contains embedded credentials');
                if (url.hostname.includes('@') || !url.hostname.includes('.')) findings.push('Unusual hostname');
                for (const key of ['next','url','redirect','return','return_to','continue','target']) {
                  const target = url.searchParams.get(key);
                  if (target) {
                    try {
                      const destination = new URL(target, url);
                      if (destination.origin !== url.origin) findings.push(`${key} redirects to a different origin: ${destination.origin}`);
                    } catch { findings.push(`${key} contains an invalid destination`); }
                  }
                }
                const trackers = [...url.searchParams.keys()].filter(key => /^utm_|^(fbclid|gclid|msclkid)$/i.test(key));
                if (trackers.length) findings.push(`Tracking parameters: ${trackers.join(', ')}`);
                return `${url.href}\nHost: ${url.hostname}\nParameters: ${url.searchParams.size}\nFindings: ${findings.length ? findings.join('; ') : 'No common warning indicators found.'}`;
              };
              try { result = text.split(/\r?\n/).filter(Boolean).map(inspect).join('\n\n'); }
              catch { throw new Error('Enter one or more absolute URLs, one per line.'); }
              break;
            }
            case 'markdown-table-generator': {
              const delimiter = selected() === 'tsv' ? '\t' : selected() === 'pipe' ? '|' : ',';
              const rows = parseDelimited(text, delimiter).map(row => row.map(value => value.trim()));
              if (!rows.length) throw new Error('Paste table values first.');
              const width = Math.max(...rows.map(row => row.length));
              const normalized = rows.map(row => Array.from({ length: width }, (_, index) => (row[index] || '').replace(/\|/g, '\\|')));
              result = `| ${normalized[0].join(' | ')} |\n| ${normalized[0].map(()=>'---').join(' | ')} |` +
                normalized.slice(1).map(row => `\n| ${row.join(' | ')} |`).join('');
              break;
            }
            case 'lorem-data-generator': {
              const count = Math.max(1, Math.min(100, Number(document.getElementById('suggested-count').value) || 5));
              const firstNames = ['Ada','Grace','Lin','Sam','Mina','Alan','Katherine','Jordan'];
              const lastNames = ['Lovelace','Hopper','Chen','Rivera','Park','Turing','Johnson','Lee'];
              const roles = ['Admin','User','Guest','Editor','Viewer'];
              const records = Array.from({length:count},(_,i)=>({id:i+1,name:`${firstNames[i%firstNames.length]} ${lastNames[(i*3)%lastNames.length]}`,role:roles[i%roles.length],active:i%4!==0,email:`user${i+1}@example.test`}));
              if (selected() === 'csv') result = serializeCsv([Object.keys(records[0]), ...records.map(record=>Object.values(record))]);
              else if (selected() === 'xml') result = `<records>\n` + records.map(r=>`  <record>${Object.entries(r).map(([k,v])=>`<${k}>${escapeHtml(String(v))}</${k}>`).join('')}</record>`).join('\n') + '\n</records>';
              else result = JSON.stringify(records,null,2);
              break;
            }
            case 'csv-column-transformer': {
              const table = parseDelimited(text);
              if (table.length < 2) throw new Error('Paste a CSV header and at least one data row.');
              let [headers, ...rows] = table;
              const operation = selected();
              const option = document.getElementById('suggested-extra')?.value.trim() || '';
              if (operation === 'rename') {
                const [from,to] = option.split(':').map(value => value.trim());
                if (!from || !to || !headers.includes(from)) throw new Error('Enter an existing:new column name, such as name:full_name.');
                headers = headers.map(v => v === from ? to : v);
              } else if (operation === 'reorder') {
                const order = option.split(',').map(v=>v.trim()).filter(Boolean);
                if (!order.length || order.some(column => !headers.includes(column)) || new Set(order).size !== order.length) throw new Error('List existing column names in the desired order, separated by commas.');
                const indexes = order.map(v=>headers.indexOf(v));
                headers = order; rows = rows.map(row=>indexes.map(i=>row[i]));
              } else if (operation === 'filter') {
                const separator = option.indexOf(':');
                if (separator <= 0) throw new Error('Enter a filter as column:value, for example active:true.');
                const header = option.slice(0, separator).trim(), value = option.slice(separator + 1).trim();
                const index = headers.indexOf(header);
                if (index < 0) throw new Error(`CSV has no column named ${header}.`);
                rows = rows.filter(row=>row[index] === value);
              } else if (operation === 'deduplicate') rows = [...new Map(rows.map(row=>[JSON.stringify(row),row])).values()];
              result = serializeCsv([headers,...rows]);
              break;
            }
            case 'similar-text-finder': {
              const lines = text.split(/\r?\n/).filter(Boolean);
              const duplicates = lines.filter((v,i)=>lines.indexOf(v)!==i);
              const unique = [...new Set(lines)];
              const similar = [];
              for (let i = 0; i < unique.length; i++) for (let j = i + 1; j < unique.length; j++) {
                const longest = Math.max(unique[i].length, unique[j].length);
                if (!longest) continue;
                const score = 1 - levenshtein(unique[i].toLowerCase(), unique[j].toLowerCase()) / longest;
                if (score >= 0.6 && unique[i].toLowerCase() !== unique[j].toLowerCase()) similar.push(`${(score * 100).toFixed(0)}% similar: ${unique[i]} ↔ ${unique[j]}`);
              }
              result = `Duplicate lines:\n${[...new Set(duplicates)].join('\n') || '(none)'}\n\nSimilar pairs (≥60%):\n${similar.join('\n') || '(none)'}`;
              break;
            }
            case 'template-placeholder-generator': {
              const values = JSON.parse(extra());
              result = text.replace(/{{\s*([\w.-]+)\s*}}/g, (_,key) => key.split('.').reduce((v,k)=>v?.[k],'') ?? values[key] ?? '');
              break;
            }
            case 'date-duration-calculator': {
              const parts = text.split(/\r?\n|to|,/i).map(v=>v.trim()).filter(Boolean);
              if (parts.length !== 2) throw new Error('Enter two dates on separate lines, separated by \"to\", or by comma.');
              const a = new Date(parts[0]), b = new Date(parts[1]);
              if (Number.isNaN(a) || Number.isNaN(b)) throw new Error('Invalid date.');
              const ms = Math.abs(b-a);
              let business = 0;
              for (let d=new Date(Math.min(a,b)); d<=new Date(Math.max(a,b)); d.setDate(d.getDate()+1)) if (d.getDay()>0 && d.getDay()<6) business++;
              result = `Elapsed milliseconds: ${ms}\nElapsed days: ${(ms/86400000).toFixed(2)}\nInclusive approximate weekdays: ${business}`;
              break;
            }
            case 'leap-year-calculator': {
              const year = Number(text);
              if (!Number.isInteger(year)) throw new Error('Enter a year.');
              const leap = year%400===0 || (year%4===0 && year%100!==0);
              result = `${year} is ${leap?'a leap year':'not a leap year'}; February has ${leap?29:28} days.`;
              break;
            }
            case 'test-data-generator': {
              const count = Math.max(1, Math.min(100, Number(document.getElementById('suggested-count').value) || 5));
              const first = ['Ada','Grace','Lin','Sam','Mina','Alan','Katherine','Jordan'];
              const last = ['Lovelace','Hopper','Chen','Rivera','Park','Turing','Johnson','Lee'];
              const records = Array.from({ length: count }, (_, index) => {
                const bytes = crypto.getRandomValues(new Uint8Array(2));
                const suffix = (bytes[0] * 256 + bytes[1]).toString(16).padStart(4, '0');
                const name = `${first[bytes[0] % first.length]} ${last[bytes[1] % last.length]}`;
                return { id: index + 1, name, email: `${name.toLowerCase().replace(/ /g,'.')}.${suffix}@example.test`, phone: `+1-555-${String(bytes[0] % 1000).padStart(3,'0')}-${String(bytes[1] % 10000).padStart(4,'0')}` };
              });
              result = selected() === 'csv' ? serializeCsv([Object.keys(records[0]), ...records.map(record=>Object.values(record))]) : JSON.stringify(records, null, 2);
              break;
            }
            case 'timezone-meeting-planner': {
              const date = dateFromWallTime(text, document.getElementById('suggested-from-zone').value);
              const zones = [...document.getElementById('suggested-extra').selectedOptions].map(option => option.value);
              if (!zones.length) throw new Error('Select at least one comparison timezone.');
              result = zones.map(zone => `${zone}: ${new Intl.DateTimeFormat(undefined,{year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:zone,timeZoneName:'short'}).format(date)}`).join('\n');
              break;
            }
            case 'log-timestamp-normalizer':
              if (selected() === 'iso') result = text.replace(/\b\d{10,13}\b/g, raw => {
                const date = new Date(Number(raw) * (raw.length === 10 ? 1000 : 1));
                if (Number.isNaN(date.getTime())) throw new Error(`Invalid epoch timestamp: ${raw}`);
                return date.toISOString();
              });
              else result = text.replace(/\b\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?\b/g, raw => {
                const date = new Date(raw);
                if (Number.isNaN(date.getTime())) throw new Error(`Invalid timestamp: ${raw}`);
                return String(selected() === 'epoch-ms' ? date.getTime() : Math.floor(date.getTime() / 1000));
              });
              break;
            case 'shell-command-escape':
              result = text.split(/\r?\n/).filter(Boolean).map(arg => {
                const escaped = arg.replace(/'/g, "'\"'\"'");
                return "'" + escaped + "'";
              }).join(' ');
              break;
            case 'svg-optimizer': {
              if (!/^\s*<svg(?:\s|>)/i.test(text)) throw new Error('Input must be an SVG document beginning with <svg>.');
              if (selected() === 'minify') result = text.replace(/<!--.*?-->/gs,'').replace(/>\s+</g,'><').replace(/<\?xml[^>]*\?>/gi,'').trim();
              else {
                const tokens = text.replace(/>\s*</g, '>\n<').trim().split('\n');
                let depth = 0;
                result = tokens.map(token => {
                  if (/^<\//.test(token)) depth = Math.max(0, depth - 1);
                  const line = `${'  '.repeat(depth)}${token.trim()}`;
                  if (/^<[^!?/][^>]*[^/]?>$/.test(token) && !/<\/[^>]+>$/.test(token)) depth++;
                  return line;
                }).join('\n');
              }
              break;
            }
            case 'image-metadata-viewer':
            case 'image-resizer-converter':
            case 'image-palette-inspector':
            case 'pdf-inspector':
            case 'file-signature-inspector':
            case 'archive-inspector':
            case 'batch-checksum-calculator': {
              const files = [...(document.getElementById('suggested-file')?.files || [])];
              if (!files.length) throw new Error('Choose a local file first.');
              if (files.length > 50) throw new Error('Choose no more than 50 files at once.');
              if (files.reduce((total,file)=>total+file.size,0) > 128*1024*1024) throw new Error('Selected files exceed the 128 MiB processing limit.');
              if (id === 'batch-checksum-calculator') {
                const rows = [];
                for (const file of files) {
                  const sha256 = await shaFile(file, 'SHA-256');
                  rows.push(`${file.name}\n  Size: ${file.size.toLocaleString()} bytes\n  SHA-256: ${sha256}`);
                }
                result = rows.join('\n\n');
              } else if (id === 'file-signature-inspector') {
                const file = files[0];
                const bytes = new Uint8Array(await file.slice(0,32).arrayBuffer());
                const hex = Array.from(bytes).map(b=>b.toString(16).padStart(2,'0')).join('');
                const signatures = [
                  [/^89504e470d0a1a0a/i,'PNG image'],[/^ffd8ff/i,'JPEG image'],[/^47494638/i,'GIF image'],
                  [/^52494646....57454250/i,'WebP image'],[/^25504446/i,'PDF document'],[/^504b0304/i,'ZIP archive'],
                  [/^1f8b/i,'GZIP archive'],[/^7f454c46/i,'ELF executable'],[/^4d5a/i,'Windows executable'],
                  [/^53514c69746520666f726d6174203300/i,'SQLite database'],[/^494433/i,'MP3 audio (ID3)']
                ];
                const detected = signatures.find(([pattern])=>pattern.test(hex))?.[1] || 'Unknown signature';
                result = `Name: ${file.name}\nDetected: ${detected}\nBrowser MIME: ${file.type||'(unknown)'}\nSize: ${file.size.toLocaleString()} bytes\nFirst ${bytes.length} bytes (hex): ${Array.from(bytes).map(b=>b.toString(16).padStart(2,'0')).join(' ')}`;
              } else if (id === 'archive-inspector') {
                const file = files[0];
                const buffer = await file.arrayBuffer();
                const bytes = new Uint8Array(buffer);
                const view = new DataView(buffer);
                const names = [];
                let eocd = -1;
                for (let i = Math.max(0, bytes.length - 65557); i <= bytes.length - 22; i++) {
                  if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
                }
                if (eocd >= 0) {
                  const entries = view.getUint16(eocd + 10, true);
                  let offset = view.getUint32(eocd + 16, true);
                  for (let i = 0; i < entries && offset + 46 <= bytes.length; i++) {
                    if (view.getUint32(offset, true) !== 0x02014b50) break;
                    const compressedSize = view.getUint32(offset + 20, true);
                    const uncompressedSize = view.getUint32(offset + 24, true);
                    const nameLength = view.getUint16(offset + 28, true);
                    const extraLength = view.getUint16(offset + 30, true);
                    const commentLength = view.getUint16(offset + 32, true);
                    const name = new TextDecoder().decode(bytes.slice(offset + 46, offset + 46 + nameLength));
                    names.push(`${name} (${uncompressedSize.toLocaleString()} bytes${compressedSize !== uncompressedSize ? `, compressed ${compressedSize.toLocaleString()}` : ''})`);
                    offset += 46 + nameLength + extraLength + commentLength;
                  }
                  result = `ZIP archive: ${file.name}\nEntries: ${entries}\n\n${names.slice(0,200).join('\n') || 'No readable central-directory entries.'}${entries > 200 ? '\n(Showing first 200 entries.)' : ''}`;
                } else if (file.name.toLowerCase().endsWith('.tar') || file.name.toLowerCase().endsWith('.tgz')) {
                  let offset = 0;
                  while (offset + 512 <= bytes.length) {
                    const header = bytes.slice(offset, offset + 512);
                    if (header.every(value=>value===0)) break;
                    const name = new TextDecoder().decode(header.slice(0,100)).replace(/\0.*$/,'');
                    const sizeText = new TextDecoder().decode(header.slice(124,136)).replace(/\0.*$/,'').trim();
                    const size = parseInt(sizeText || '0',8) || 0;
                    names.push(`${name} (${size.toLocaleString()} bytes)`);
                    offset += 512 + Math.ceil(size / 512) * 512;
                  }
                  result = `TAR archive: ${file.name}\nEntries found: ${names.length}\n\n${names.slice(0,200).join('\n') || 'No readable TAR entries.'}`;
                } else {
                  throw new Error('Could not find a ZIP central directory or TAR header. Gzip-compressed TAR is not expanded in-browser.');
                }
              } else if (id === 'pdf-inspector') {
                const file = files[0];
                const head = await file.slice(0, Math.min(file.size, 2 * 1024 * 1024)).text();
                if (!head.startsWith('%PDF-')) throw new Error('The selected file does not start with a PDF header.');
                const metadata = ['Title','Author','Subject','Creator','Producer','CreationDate','ModDate'].map(key => {
                  const match = head.match(new RegExp(`/${key}\\s*\\(([^)]*)\\)`));
                  return match ? `${key}: ${match[1].replace(/\\([()\\])/g,'$1')}` : null;
                }).filter(Boolean);
                const pages = (head.match(/\/Type\s*\/Page\b/g) || []).length;
                const textFragments = [...head.matchAll(/\(((?:\\.|[^\\)]){2,})\)\s*Tj/g)].slice(0,20).map(match => match[1].replace(/\\([()\\])/g,'$1'));
                result = `Name: ${file.name}\nSize: ${file.size.toLocaleString()} bytes\nVersion: ${head.slice(0,8)}\nPage objects found in first 2 MiB: ${pages || 'not reliably detectable'}\n\nMetadata:\n${metadata.join('\n') || 'No uncompressed Info metadata found in scanned bytes.'}\n\nVisible text snippets (uncompressed only):\n${textFragments.join('\n') || 'No uncompressed text snippets found.'}\n\nCompressed PDF objects require a full PDF parser.`;
              } else {
                const file = files[0];
                const bitmap = await createImageBitmap(file);
                if (id === 'image-resizer-converter') {
                  const requestedWidth = Number(document.getElementById('suggested-width').value);
                  const requestedHeight = Number(document.getElementById('suggested-height').value);
                  if (!Number.isInteger(requestedWidth) || !Number.isInteger(requestedHeight) || requestedWidth < 1 || requestedHeight < 1 || requestedWidth > 10000 || requestedHeight > 10000) throw new Error('Width and height must be between 1 and 10,000 pixels.');
                  let width = requestedWidth, height = requestedHeight;
                  if (document.getElementById('suggested-preserve').checked) {
                    const scale = Math.min(requestedWidth / bitmap.width, requestedHeight / bitmap.height);
                    width = Math.max(1, Math.round(bitmap.width * scale));
                    height = Math.max(1, Math.round(bitmap.height * scale));
                  }
                  const canvas = document.createElement('canvas');
                  canvas.width = width;
                  canvas.height = height;
                  const context = canvas.getContext('2d');
                  if (!context) throw new Error('Canvas is unavailable in this browser.');
                  context.drawImage(bitmap,0,0,canvas.width,canvas.height);
                  const mime = selected();
                  const blob = await new Promise((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('Could not encode the resized image.')), mime, 0.92));
                  if (!out.isConnected) { bitmap.close(); return; }
                  const url = URL.createObjectURL(blob);
                  const extension = mime === 'image/jpeg' ? 'jpg' : mime.slice(6);
                  out.textContent = `Resized to ${canvas.width} × ${canvas.height} pixels (${mime}). `;
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = `${file.name.replace(/\.[^.]+$/, '')}-resized.${extension}`;
                  link.textContent = 'Download resized image';
                  link.style.cssText = 'display:inline-block;margin-top:10px;color:#34d399;';
                  out.append(document.createElement('br'), link);
                  bitmap.close();
                  return;
                }
                if (id === 'image-palette-inspector') {
                  const canvas = document.createElement('canvas');
                  canvas.width = 64; canvas.height = 64;
                  const ctx = canvas.getContext('2d');
                  if (!ctx) throw new Error('Canvas is unavailable in this browser.');
                  ctx.drawImage(bitmap,0,0,64,64);
                  const data = ctx.getImageData(0,0,64,64).data;
                  const colors = new Map();
                  for (let i=0;i<data.length;i+=4) {
                    if (data[i+3] < 128) continue;
                    const hex = '#' + [data[i],data[i+1],data[i+2]].map(v=>v.toString(16).padStart(2,'0')).join('');
                    colors.set(hex,(colors.get(hex)||0)+1);
                  }
                  result = [...colors.entries()].sort((a,b)=>b[1]-a[1]).slice(0,12).map(([c,n])=>`${c} (${n} pixels)`).join('\n');
                } else result = `Name: ${file.name}\nMIME: ${file.type||'(unknown)'}\nSize: ${file.size.toLocaleString()} bytes\nDimensions: ${bitmap.width} × ${bitmap.height}`;
                bitmap.close();
              }
              break;
            }
            default:
              throw new Error('This tool does not have an implementation yet. Please report the tool name so it can be added.');
          }
          if (!out.isConnected) return;
          out.textContent = result;
        } catch (err) {
          if (!out.isConnected) return;
          out.textContent = `Error: ${err.message}`;
          out.style.color = '#ef4444';
        }
      }

      document.getElementById('suggested-run').addEventListener('click', run);
      document.getElementById('suggested-copy').addEventListener('click', () => copyText(out.textContent,'Output copied'));
      document.getElementById('suggested-clear').addEventListener('click', () => {
        const inputEl = document.getElementById('suggested-input');
        if (inputEl) inputEl.value = '';
        out.textContent = '';
        out.removeAttribute('style');
      });
    }

    document.addEventListener('keydown', e => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
        e.preventDefault();
        const sb = document.getElementById('sidebar-search');
        if (sb) sb.focus();
      }
    });

    applyTheme();
    renderSidebar();
    updateTopbar();
    renderMain();
  