# Personal site

A small static blog with photo posts, an About page and a Cat page.
It is built by `build.py` (Python, Markdown, Jinja2, Pillow) into plain HTML in `public/`,
and `make publish` copies that build to the repository root, which GitHub Pages serves.

## Commands

    make setup    # first time only: create .venv and install dependencies
    make serve    # http://localhost:4000, rebuilds and reloads the browser on every save
    make build    # production build into public/
    make publish  # build, then copy public/ to the repository root (then commit and push)

## Where things live

| Path | What |
| --- | --- |
| `site.yml` | title (browser tab), author, top navigation, URL, custom domain, analytics id |
| `content/<name>.md` | a standalone page, served at `/<name>/` (e.g. `about.md` → `/about/`) |
| `content/posts/YYYY/MM/<slug>.md` | a post, served at `/YYYY/MM/<slug>/` |
| `content/posts/YYYY/MM/<slug>/` | that post's images; reference them by file name only |
| `photos/albums.yml` | photo posts and the Cat page; see the notes at the top of the file |
| `photos/<folder>/` | original photos; resized copies are generated and cached in `.cache/` |
| `templates/` | Jinja2 page templates |
| `static/` | CSS, JS, fonts (WOFF2), favicon / header cat icon, About photo, copied as-is |
| `fonts-src/` | full LXGW WenKai font (not in git; downloaded automatically if missing). Each build publishes only the Chinese characters the site uses, as `fonts/LXGWWenKai.woff2` |

## Writing a post

```markdown
---
title: My New Post
date: 2026-11-29
unlisted: true        # optional: hide from the blog list (still reachable by link)
draft: true           # optional: leave the post out of the site entirely
description: ...      # optional: meta description
---

Text with inline math $e^{i\pi}+1=0$ and display math:

$$\int_0^1 x\,dx = \tfrac12$$
```

* Single line breaks are kept (as in the old blog).
* Math is rendered by MathJax, which is loaded only on pages that contain math.
* Fenced code blocks with a language (` ```python `) are highlighted and labelled.
* Click any image in a post to zoom. Keep post images at most ~1600px on the long edge.

## Adding a photo post

1. Put the photos in `photos/<slug>/` (e.g. `photos/2026-5-china/`).
2. Add a line to `photos/albums.yml`:
   `- { slug: 2026-5-china, title: China, date: 2026-05, camera: Fujifilm X100VI }`

The post is dated by the earliest photo taken in that month (from the photos' EXIF data).
Thumbnails (560px tall) and viewer images (2048px) are generated on the next build; only these
are published, never the originals. Cat photos go in `photos/cat/` and appear on `/cat/`,
grouped by year.
