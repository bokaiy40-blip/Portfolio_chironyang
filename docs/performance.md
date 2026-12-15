# Performance release checklist

The branch preserves the current interactive design. Social cards use posters and only the selected visible video plays. Reduced-motion or data-saving users can activate a video manually. Competition previews load adjacent slides only.

## Generate optimized assets before deployment
Install Python 3.12 and FFmpeg, then run:
```sh
python -m pip install -r scripts/requirements-media.txt
python scripts/optimize-media.py
pnpm install --frozen-lockfile
pnpm build
```
The CI workflow runs these commands and provides an optimized-media artifact. Download it, place the generated files under public/optimized and src/media-manifest.ts, review their sizes and visual fidelity, and commit both before merging for the normal Vercel build. No source media is overwritten. AVIF variants are generated where supported; the current runtime uses WebP responsive variants. Original files remain available. Do not publish the generated manifest without its matching optimized assets.

## Optional external CDN
Upload public/optimized contents preserving the /optimized/ prefix to a configured R2/CDN custom domain. Set VITE_MEDIA_BASE_URL to that domain (no trailing path). Confirm HTTP range support, content types, HTTPS and CORS before enabling. Leave unset to serve locally. Vercel cache headers apply to versioned assets only. No cloud account or DNS changes are made by this branch.

## Verify
- Compare before/after Lighthouse mobile and desktop with identical throttling and cold cache; also test repeat visits.
- Network: only selected social video starts; adjacent cards show posters; leaving section/background tab pauses videos.
- Test horizontal hobbies scrolling, photo quality, hero flip, keyboard navigation, slideshow, contact form and 3D badge.
- Check both PDF downloads and /resume/ on the preview deployment.
- Aim for LCP <= 2.5s, CLS <= .1 and INP <= 200ms at the 75th percentile. No measured improvements are claimed until testing.
- Audit original media for EXIF GPS and sensitive material before publishing; generated raster files omit EXIF. Contact API already validates inputs and rate-limits submissions; retain server-side controls.
- Full bilingual interactive site, individual project case studies, PWA offline service worker and broader JS/CSS refactor are separate changes requiring content/design and browser regression testing.
