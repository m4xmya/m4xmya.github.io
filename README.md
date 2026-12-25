# Allulator Website (`m4xmya.github.io`)

Official SEO landing page and multi-page documentation hub for **[Allulator](https://github.com/m4xmya/Allulator)** — an open-source, controller-first multi-system Android 13+ game launcher & emulator.

- **Live URL:** `https://m4xmya.github.io/`
- **App Repository:** `https://github.com/m4xmya/Allulator`

## Site Structure

| Route | Purpose |
| --- | --- |
| `/` | Main landing page (`SoftwareApplication` + `WebSite` JSON-LD, interactive phone showcase, 6-accent live preview, features, engine credits) |
| `/systems/` | Hub for all 14 supported platforms (`ItemList` JSON-LD) |
| `/windows-on-android/` | Windows PC games on Android via Wine, Box64/FEX & DXVK (`TechArticle` JSON-LD) |
| `/mac-and-switch-2-on-android/` | Apple Silicon Mac (Machlator) & Switch 2 native ARM64 + Vulkan guide |
| `/retro-consoles/` | Sony (PS1, PS2, PSP, PS Vita) & Nintendo (N64, GameCube, DS, 3DS, GB/GBC/GBA) guide |
| `/requirements/` | Device requirements, BIOS matrix & APK install guide (`HowTo` JSON-LD) |
| `/faq/` | 12 Frequently Asked Questions (`FAQPage` JSON-LD for Google Rich Results) |
| `/terms/` | Terms of Use, Legal Disclaimer & GPL-3.0 licensing |

## Editing & Rebuilding

The site is pure static HTML/CSS/JS with zero runtime dependencies. Edit `scripts/data.mjs` or `scripts/build.mjs`, then run:

```bash
node scripts/build.mjs
node scripts/verify.mjs
```

Commit and push to `main` — GitHub Pages publishes directly from root (`.nojekyll` enabled).

## Post-Deploy SEO Checklist

1. **GitHub Pages:** Ensure Pages is enabled from branch `main` / `/ (root)` and **Enforce HTTPS** is checked.
2. **Main Repo Link:** In `m4xmya/Allulator` → Settings / About → set Website to `https://m4xmya.github.io/` (strong high-authority backlink!).
3. **Google Search Console:** Add `https://m4xmya.github.io/` as a URL-prefix property, verify via HTML file or `<meta name="google-site-verification">`, and submit `https://m4xmya.github.io/sitemap.xml`.
4. **Bing Webmaster Tools:** Import directly from Google Search Console so Bing, DuckDuckGo, and AI search engines index it quickly.
5. **Optional Custom Domain:** Add a `CNAME` file at the repo root with your domain and update `SITE.baseUrl` in `scripts/data.mjs`, then re-run `node scripts/build.mjs`.
