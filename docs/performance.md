# Portfolio builds and media

Run `pnpm install --frozen-lockfile` and `pnpm build`. The build includes the versioned media in `public/optimized/` and its matching `src/media-manifest.json`. Vite generates both language editions, project pages, résumés and the sitemap. Edit project copy in `scripts/projects.json`.

After changing source photos or clips, install FFmpeg and the Python dependencies in `scripts/requirements-media.txt`, then run `python scripts/optimize-media.py`. Commit the new media and updated manifest together. Set `FFMPEG` to an executable path if FFmpeg is outside PATH. Browsers select AVIF or WebP by screen width. The project video retains its audio.

The production domain uses the Cloudflare Pages project `yang-bokai-pepper-portfolio`. From the repository root, `wrangler pages deploy dist --project-name yang-bokai-pepper-portfolio --branch main` publishes the build and the contact function. Versioned media uses the same CDN as the site. A separate media host can be selected with `VITE_MEDIA_BASE_URL` when the full optimized directory is available there.

The service worker keeps the compact résumés available offline and remembers visited project pages. Contact submissions go directly to the server.