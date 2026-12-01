#!/usr/bin/env python3
"""Static site generator for the personal site.

    python build.py            build into ./public
    python build.py serve      build, serve on http://localhost:4000, rebuild + live-reload on change
    python build.py posts      list published and unpublished posts
    python build.py move <YYYY/MM/slug> published|unpublished
                               move a post (its .md and its image folder) between the two folders

Layout of the source tree:
    site.yml                   site-wide settings (title, home page, url, ...)
    content/<name>.md          extra standalone pages  -> /<name>/
    content/published/**.md    posts                    -> /<path-without-.md>/
    content/published/**/<f>   post assets (images...)  -> copied to the same relative path
    content/unpublished/       posts kept out of the site (same YYYY/MM/<slug> layout)
    photos/albums.yml          photo album metadata
    photos/<album>/*.jpg       original photos (resized into thumbnails at build time)
    templates/                 Jinja2 templates
    static/                    copied verbatim to the site root
"""
from __future__ import annotations

import datetime as dt
import hashlib
import html
import json
import os
import re
import shutil
import sys
import threading
import time
import urllib.request
from concurrent.futures import ProcessPoolExecutor
from dataclasses import dataclass, field
from pathlib import Path
from xml.sax.saxutils import escape as xml_escape

import yaml
from jinja2 import Environment, FileSystemLoader, select_autoescape
from markdown_it import MarkdownIt
from mdit_py_plugins.anchors import anchors_plugin
from mdit_py_plugins.dollarmath import dollarmath_plugin
from mdit_py_plugins.footnote import footnote_plugin
from pygments import highlight as pyg_highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import get_lexer_by_name
from pygments.util import ClassNotFound

ROOT = Path(__file__).resolve().parent
CONTENT = ROOT / "content"
BLOG_URL = "/blog/"                    # the blog list (the home page is set by `home` in site.yml)
POSTS = CONTENT / "published"          # built into the site
UNPUBLISHED = CONTENT / "unpublished"  # kept, but not built
PHOTOS = ROOT / "photos"
TEMPLATES = ROOT / "templates"
STATIC = ROOT / "static"
OUT = ROOT / "public"
CACHE = ROOT / ".cache"
# LXGW WenKai (Chinese): the full ~26 MB font stays local (fonts-src/, not in git); each build
# publishes only the characters the site uses, as fonts/LXGWWenKai.woff2
WENKAI_SRC = ROOT / "fonts-src" / "LXGWWenKai-Regular.ttf"
WENKAI_URL = "https://github.com/lxgw/LxgwWenKai/releases/latest/download/LXGWWenKai-Regular.ttf"
CJK = re.compile("[\u2e80-\u2fdf\u3000-\u303f\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]")

IGNORED = {".DS_Store", "Thumbs.db"}
PHOTO_EXT = {".jpg", ".jpeg", ".png", ".webp"}
THUMB_HEIGHT = 560      # px; grid rows render up to ~260px tall, so this is sharp on 2x screens
LARGE_EDGE = 2048       # px; long edge of the lightbox image
THUMB_QUALITY, LARGE_QUALITY = 82, 82


# --------------------------------------------------------------------------- markdown

def _highlight(code: str, lang: str, _attrs) -> str:
    lang = (lang or "").strip().lower()
    label = {"cpp": "C++", "c++": "C++", "sh": "bash", "shell": "bash"}.get(lang, lang)
    try:
        lexer = get_lexer_by_name(lang) if lang else None
    except ClassNotFound:
        lexer = None
    if lexer is None:
        body = html.escape(code)
    else:
        body = pyg_highlight(code, lexer, HtmlFormatter(nowrap=True))
    attr = f' data-lang="{html.escape(label)}"' if label else ""
    return f'<div class="highlight"{attr}><pre><code>{body}</code></pre></div>\n'


def _slug(title: str) -> str:
    s = re.sub(r"<[^>]+>", "", title).strip().lower()
    s = re.sub(r"[^\w\- ]+", "", s, flags=re.UNICODE)
    return re.sub(r"\s+", "-", s).strip("-") or "section"


def make_markdown() -> MarkdownIt:
    md = MarkdownIt("commonmark", {"html": True, "breaks": True, "highlight": _highlight})
    md.enable(["table", "strikethrough"])
    md.use(footnote_plugin)
    md.use(anchors_plugin, min_level=1, max_level=4, slug_func=_slug)
    md.use(dollarmath_plugin, allow_space=True, allow_digits=False, double_inline=True)

    # Math is left as TeX for MathJax in the browser; only HTML-escaping is applied.
    def inline(self, tokens, idx, options, env):
        env["has_math"] = True
        return f'<span class="math">\\({html.escape(tokens[idx].content)}\\)</span>'

    def block(self, tokens, idx, options, env):
        env["has_math"] = True
        return f'<div class="math">\\[{html.escape(tokens[idx].content)}\\]</div>\n'

    md.add_render_rule("math_inline", inline)
    md.add_render_rule("math_inline_double", block)
    md.add_render_rule("math_block", block)
    md.add_render_rule("math_block_label", block)
    return md


FRONT_MATTER = re.compile(r"\A---\s*\n(.*?)\n---\s*\n", re.S)


def read_markdown(path: Path) -> tuple[dict, str]:
    text = path.read_text(encoding="utf-8")
    m = FRONT_MATTER.match(text)
    if not m:
        return {}, text
    return (yaml.safe_load(m.group(1)) or {}), text[m.end():]


def to_date(value) -> dt.date:
    if isinstance(value, dt.datetime):
        return value.date()
    if isinstance(value, dt.date):
        return value
    if value:
        return dt.date.fromisoformat(str(value)[:10])
    return dt.date.today()


def plain_text(rendered: str) -> str:
    text = re.sub(r"<(script|style)\b.*?</\1>", " ", rendered, flags=re.S | re.I)
    text = re.sub(r"<[^>]+>", " ", text)
    return re.sub(r"\s+", " ", html.unescape(text)).strip()


# --------------------------------------------------------------------------- model

@dataclass
class Page:
    source: Path
    url: str
    title: str
    date: dt.date
    body_html: str
    has_math: bool
    unlisted: bool = False
    description: str = ""

    @property
    def plain_title(self) -> str:
        return html.unescape(re.sub(r"<[^>]+>", "", self.title))


@dataclass
class Photo:
    name: str
    folder: str             # the photos/<folder>/ it comes from
    thumb: str
    large: str
    width: int
    height: int
    taken: dt.date | None = None   # capture date from EXIF, when the camera recorded one
    taken_at: str = ""             # full capture time (ISO text), for ordering photos within a day

    @property
    def ratio(self) -> float:
        return round(self.width / self.height, 4)


@dataclass
class Group:
    """One folder of photos. A plain album has one untitled group; a combined post has several."""
    slug: str
    title: str
    photos: list[Photo] = field(default_factory=list)

    @property
    def first_taken(self) -> dt.date | None:
        return min((p.taken for p in self.photos if p.taken), default=None)


@dataclass
class Album:
    slug: str
    title: str
    date: str               # YYYY-MM from albums.yml
    camera: str
    url: str
    unlisted: bool = False
    description: str = ""
    page: str = ""          # a standalone page (e.g. /cat/) instead of a post under /photos/
    emoji: str = "&#128247;"  # shown before the title in the blog list and on the post
    by_year: bool = False   # regroup the photos into one section per year, newest first
    groups: list[Group] = field(default_factory=list)

    @property
    def photos(self) -> list[Photo]:
        return [p for g in self.groups for p in g.photos]

    @property
    def post_title(self) -> str:
        """Title as shown in the blog list and on the album page (standalone pages get no camera)."""
        if self.page or not self.emoji:
            return html.escape(self.title)
        return f"{self.emoji} {html.escape(self.title)}"

    @property
    def month(self) -> dt.date | None:
        try:
            return dt.datetime.strptime(str(self.date), "%Y-%m").date()
        except ValueError:
            return None

    @property
    def sort_date(self) -> dt.date | None:
        """The earliest EXIF capture date within the album's month, else the 1st of that month."""
        m = self.month
        if m is None:
            return None
        taken = [p.taken for p in self.photos if p.taken and (p.taken.year, p.taken.month) == (m.year, m.month)]
        return min(taken, default=m)

    @property
    def date_label(self) -> str:
        m = self.month
        return m.strftime("%B %Y") if m else str(self.date or "")


# --------------------------------------------------------------------------- photos

def _resize(job: tuple[str, str, str, int, str]) -> tuple[str, int, int]:
    """Worker: make one derivative image. Returns (dest, width, height)."""
    from PIL import Image, ImageOps

    src, dest, mode, size, _stamp = job
    with Image.open(src) as im:
        if mode == "thumb":
            im.draft("RGB", (size * 3, size))  # fast JPEG downscale while decoding
        else:
            im.draft("RGB", (size, size))
        im = ImageOps.exif_transpose(im).convert("RGB")
        w, h = im.size
        if mode == "thumb":
            scale = size / h
        else:
            scale = size / max(w, h)
        if scale < 1:
            im = im.resize((round(w * scale), round(h * scale)), Image.LANCZOS)
        Path(dest).parent.mkdir(parents=True, exist_ok=True)
        tmp = dest + ".tmp"
        im.save(tmp, "JPEG", quality=THUMB_QUALITY if mode == "thumb" else LARGE_QUALITY, optimize=True, progressive=True)
        os.replace(tmp, dest)
        return dest, im.size[0], im.size[1]


def _exif_date(path: Path) -> str:
    """Capture time (YYYY-MM-DDTHH:MM:SS, or YYYY-MM-DD) from a photo's EXIF, or "" if it has none."""
    from PIL import Image
    try:
        with Image.open(path) as im:
            ex = im.getexif()
            value = ex.get_ifd(0x8769).get(36867) or ex.get(306)  # DateTimeOriginal, else DateTime
    except Exception:
        return ""
    m = re.match(r"(\d{4})[:-](\d{2})[:-](\d{2})(?:[ T](\d{2}):(\d{2}):(\d{2}))?", str(value or ""))
    if not m:
        return ""
    day = "-".join(m.groups()[:3])
    return f"{day}T{':'.join(m.groups()[3:])}" if m.group(4) else day


def load_albums(log) -> list[Album]:
    meta_file = PHOTOS / "albums.yml"
    if not meta_file.exists():
        return []
    entries = yaml.safe_load(meta_file.read_text(encoding="utf-8")) or []
    index_file = CACHE / "photos" / "index.json"
    try:
        index = json.loads(index_file.read_text())
    except (OSError, ValueError):
        index = {}

    albums, jobs, dirty, seen = [], [], False, set()
    for e in entries:
        if e.get("draft"):  # draft: true keeps a photo post out of the site
            continue
        slug = str(e["slug"])
        album = Album(
            slug=slug, title=e.get("title", slug), date=str(e.get("date", "")),
            camera=e.get("camera", ""), url=e.get("page") or f"/photos/{slug}/", unlisted=bool(e.get("unlisted")),
            description=e.get("description", ""),
            page=str(e.get("page") or ""), by_year=bool(e.get("by_year")),
            emoji=str(e["emoji"]) if "emoji" in e else "&#128247;",
        )
        overrides = {str(k): str(v) for k, v in (e.get("dates") or {}).items()}  # file name -> date typed in by hand
        # a combined post lists its folders under `groups`; a plain album is its own single folder
        specs = e.get("groups") or [{"slug": slug, "title": ""}]
        for spec in specs:
            gslug = str(spec["slug"])
            group = Group(slug=gslug, title=spec.get("title", ""))
            folder = PHOTOS / gslug
            files = sorted(p for p in folder.glob("*") if p.suffix.lower() in PHOTO_EXT) if folder.is_dir() else []
            if not files:
                log(f"  ! photo folder '{gslug}' has no photos, skipped")
                continue
            for f in files:
                # identify a photo by its content, not its file date: a fresh checkout (e.g. the
                # GitHub build) has new dates but can still reuse cached resized copies
                st = f.stat()
                hkey = f"hash/{gslug}/{f.name}"
                seen.add(hkey)
                if index.get(hkey, {}).get("file") != f"{st.st_mtime_ns}:{st.st_size}":
                    index[hkey] = {"file": f"{st.st_mtime_ns}:{st.st_size}",
                                   "sha": hashlib.sha1(f.read_bytes()).hexdigest()}
                    dirty = True
                stamp = f"{index[hkey]['sha']}:{THUMB_HEIGHT}:{LARGE_EDGE}:{THUMB_QUALITY}:{LARGE_QUALITY}"
                stem = f.stem
                for mode, size in (("thumb", THUMB_HEIGHT), ("large", LARGE_EDGE)):
                    dest = CACHE / "photos" / gslug / mode / f"{stem}.jpg"
                    key = str(dest.relative_to(CACHE))
                    seen.add(key)
                    if not dest.exists() or index.get(key, {}).get("stamp") != stamp:
                        jobs.append((str(f), str(dest), mode, size, stamp))
                ekey = f"exif2/{gslug}/{f.name}"
                seen.add(ekey)
                if index.get(ekey, {}).get("stamp") != stamp:
                    index[ekey] = {"stamp": stamp, "date": _exif_date(f)}
                    dirty = True
                taken = overrides.get(f.name) or overrides.get(stem) or index[ekey]["date"]
                group.photos.append(Photo(stem, gslug, f"/photos/{gslug}/t/{stem}.jpg", f"/photos/{gslug}/l/{stem}.jpg",
                                          0, 0, dt.date.fromisoformat(taken[:10]) if taken else None, taken))
            if not group.title and album.groups and not album.groups[-1].title:
                album.groups[-1].photos.extend(group.photos)  # untitled folders join the gallery, in listed order
            else:
                album.groups.append(group)
        if not album.groups:
            log(f"  ! album '{slug}' has no photos, skipped")
            continue
        if e.get("reverse"):  # photos are in file-name order; flip it
            for g in album.groups:
                g.photos.reverse()
        if album.by_year:  # one section per year, newest first; photos without a date are left out
            ordered = sorted((p for p in album.photos if p.taken_at), key=lambda p: p.taken_at, reverse=True)
            years: dict[str, Group] = {}
            for p in ordered:
                years.setdefault(str(p.taken.year), Group(slug=f"y{p.taken.year}", title=str(p.taken.year))).photos.append(p)
            album.groups = list(years.values())
        elif len(album.groups) > 1:  # sections of a combined post run in the order they were taken
            album.groups.sort(key=lambda g: g.first_taken or dt.date.max)
        albums.append(album)

    if jobs:
        log(f"  resizing {len(jobs)} photo derivatives (cached after the first run)...")
        with ProcessPoolExecutor() as pool:
            for (src, dest, mode, size, stamp), (_, w, h) in zip(jobs, pool.map(_resize, jobs, chunksize=2)):
                index[str(Path(dest).relative_to(CACHE))] = {"stamp": stamp, "w": w, "h": h}
        dirty = True
    stale = [k for k in index if k not in seen]
    for k in stale:
        del index[k]
        if k.startswith("photos/"):
            (CACHE / k).unlink(missing_ok=True)
    if stale:
        dirty = True
    if dirty:
        index_file.parent.mkdir(parents=True, exist_ok=True)
        index_file.write_text(json.dumps(index, indent=0))

    for album in albums:
        for p in album.photos:
            dims = index.get(f"photos/{p.folder}/thumb/{p.name}.jpg", {})
            p.width, p.height = dims.get("w", 3), dims.get("h", 2)
    return albums


# --------------------------------------------------------------------------- Chinese font

def build_wenkai(site_dir: Path, log) -> None:
    """Subset LXGW WenKai to the CJK characters used anywhere in the built site."""
    chars = set()
    for f in list(site_dir.rglob("*.html")) + [site_dir / "search.json"]:
        if f.exists():
            chars.update(CJK.findall(f.read_text(encoding="utf-8", errors="ignore")))
    if not chars:
        return
    key = hashlib.sha1("".join(sorted(chars)).encode()).hexdigest()[:12]
    cached = CACHE / "fonts" / f"wenkai-{key}.woff2"
    if not cached.exists():
        if not WENKAI_SRC.exists():
            log("  downloading LXGW WenKai (one time, ~26 MB)...")
            try:
                WENKAI_SRC.parent.mkdir(parents=True, exist_ok=True)
                urllib.request.urlretrieve(WENKAI_URL, WENKAI_SRC.with_suffix(".part"))
                WENKAI_SRC.with_suffix(".part").rename(WENKAI_SRC)
            except OSError as exc:
                log(f"  ! could not download LXGW WenKai ({exc}); Chinese text uses the system font")
                return
        from fontTools import subset
        log(f"  subsetting LXGW WenKai to {len(chars)} characters...")
        opts = subset.Options()
        opts.flavor = "woff2"
        opts.layout_features = ["*"]
        font = subset.load_font(str(WENKAI_SRC), opts)
        sub = subset.Subsetter(opts)
        sub.populate(text="".join(chars))
        sub.subset(font)
        cached.parent.mkdir(parents=True, exist_ok=True)
        for old in cached.parent.glob("wenkai-*.woff2"):  # keep only the current subset
            old.unlink()
        subset.save_font(font, str(cached), opts)
    dest = site_dir / "fonts" / "LXGWWenKai.woff2"
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(cached, dest)


# --------------------------------------------------------------------------- build

def link_or_copy(src: Path, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    try:
        os.link(src, dest)
    except OSError:
        shutil.copy2(src, dest)


def copy_tree(src: Path, dest: Path, skip_suffix: tuple[str, ...] = ()) -> None:
    for p in src.rglob("*"):
        if p.is_file() and p.name not in IGNORED and not p.name.endswith(skip_suffix):
            link_or_copy(p, dest / p.relative_to(src))


def build(dev: bool = False, log=print) -> float:
    t0 = time.time()
    site = yaml.safe_load((ROOT / "site.yml").read_text(encoding="utf-8"))
    md = make_markdown()

    def render_md(path: Path, url: str, fm: dict, body: str) -> Page:
        env: dict = {}
        # format: html inserts the body as written (for posts that are hand-built HTML, e.g. with charts)
        body_html = body if fm.get("format") == "html" else md.render(body, env)
        title = str(fm.get("title") or path.stem.replace("-", " ").title())
        return Page(
            source=path, url=url, title=title, date=to_date(fm.get("date")),
            body_html=body_html,
            has_math=bool(env.get("has_math")), unlisted=bool(fm.get("unlisted")),
            description=str(fm.get("description") or ""),
        )

    # posts
    posts: list[Page] = []
    for path in sorted(POSTS.rglob("*.md")):
        fm, body = read_markdown(path)
        if fm.get("draft"):  # draft: true keeps a post out of the site entirely
            continue
        rel = path.relative_to(POSTS).with_suffix("")
        posts.append(render_md(path, "/" + rel.as_posix() + "/", fm, body))
    posts.sort(key=lambda p: (p.date, p.url), reverse=True)
    listed = [p for p in posts if not p.unlisted]

    albums = load_albums(log)
    listed_albums = [a for a in albums if not a.unlisted and a.sort_date]

    # the blog list: posts and photo albums together, newest first
    entries = [{"title": p.title, "url": p.url, "date": p.date, "label": p.date.strftime("%b %d")}
               for p in listed]
    entries += [{"title": a.post_title, "url": a.url, "date": a.sort_date, "label": a.sort_date.strftime("%b %d")}
                for a in listed_albums]
    entries.sort(key=lambda e: e["date"], reverse=True)  # stable: same-month albums keep albums.yml order
    years: list[tuple[int, list[dict]]] = []
    for e in entries:
        if not years or years[-1][0] != e["date"].year:
            years.append((e["date"].year, []))
        years[-1][1].append(e)

    jenv = Environment(loader=FileSystemLoader(TEMPLATES), autoescape=select_autoescape(["html", "xml"]),
                       trim_blocks=True, lstrip_blocks=True)
    jenv.filters["fmt"] = lambda d, f="%B %-d, %Y": d.strftime(f)
    jenv.globals.update(site=site, dev=dev)

    tmp = OUT.with_name(OUT.name + ".tmp")
    if tmp.exists():
        shutil.rmtree(tmp)
    tmp.mkdir()

    def write(url: str, template: str, **ctx) -> None:
        dest = tmp / url.lstrip("/")
        if url.endswith("/"):
            dest = dest / "index.html"
        dest.parent.mkdir(parents=True, exist_ok=True)
        ctx.setdefault("current", url)
        dest.write_text(jenv.get_template(template).render(**ctx), encoding="utf-8")

    # static files, post assets, photo derivatives
    copy_tree(STATIC, tmp)
    copy_tree(POSTS, tmp, skip_suffix=(".md",))
    for a in albums:
        for p in a.photos:
            link_or_copy(CACHE / "photos" / p.folder / "thumb" / f"{p.name}.jpg", tmp / p.thumb.lstrip("/"))
            link_or_copy(CACHE / "photos" / p.folder / "large" / f"{p.name}.jpg", tmp / p.large.lstrip("/"))

    # pages: the blog list is the home page; content/<name>.md becomes /<name>/
    write(BLOG_URL, "archive.html", years=years)
    home = str(site.get("home") or "")   # content/<home>.md is served at "/" instead of /<home>/
    pages = []
    for path in sorted(CONTENT.glob("*.md")):
        pg = render_md(path, "/" if path.stem == home else f"/{path.stem}/", *read_markdown(path))
        write(pg.url, "page.html", page=pg)
        pages.append(pg.url)
    for p in posts:
        write(p.url, "post.html", page=p)
    for a in albums:
        write(a.url, "album.html", album=a)
    write("/404.html", "404.html")

    # machine-readable outputs, then the Chinese font subset (it scans the finished pages)
    search = [{"t": p.plain_title, "u": p.url, "d": p.date.isoformat(), "b": plain_text(p.body_html)}
              for p in posts]
    search += [{"t": html.unescape(a.post_title) + (f", {a.date_label}" if a.date_label else ""), "u": a.url, "d": a.sort_date.isoformat(),
                "b": " ".join(filter(None, [a.title, a.date_label, a.camera, a.description]
                                         + [g.title for g in a.groups]))}
               for a in listed_albums]
    (tmp / "search.json").write_text(json.dumps(search, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    base = site["url"].rstrip("/")
    feed = [
        '<?xml version="1.0" encoding="utf-8"?>',
        '<feed xmlns="http://www.w3.org/2005/Atom">',
        f"<title>{xml_escape(site['title'])}</title>",
        f'<link href="{base}/atom.xml" rel="self"/><link href="{base}/"/>',
        f"<id>{base}/</id><author><name>{xml_escape(site['author'])}</name></author>",
        f"<updated>{(listed[0].date if listed else dt.date.today()).isoformat()}T00:00:00Z</updated>",
    ]
    for p in listed[:20]:
        summary = plain_text(p.body_html)[:280]
        feed.append(
            f"<entry><title>{xml_escape(p.plain_title)}</title><link href=\"{base}{p.url}\"/>"
            f"<id>{base}{p.url}</id><updated>{p.date.isoformat()}T00:00:00Z</updated>"
            f"<summary>{xml_escape(summary)}</summary></entry>")
    feed.append("</feed>")
    (tmp / "atom.xml").write_text("\n".join(feed), encoding="utf-8")

    urls = pages + [BLOG_URL] + [p.url for p in posts] + [a.url for a in listed_albums + [a for a in albums if a.page]]
    (tmp / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(f"<url><loc>{base}{u}</loc></url>" for u in urls) + "\n</urlset>\n", encoding="utf-8")
    if site.get("cname"):
        (tmp / "CNAME").write_text(site["cname"] + "\n")
    build_wenkai(tmp, log)

    # swap the finished build into place
    old = OUT.with_name(OUT.name + ".old")
    if old.exists():
        shutil.rmtree(old)
    if OUT.exists():
        OUT.rename(old)
    tmp.rename(OUT)
    if old.exists():
        shutil.rmtree(old)

    elapsed = time.time() - t0
    log(f"  built {len(posts)} posts ({len(listed)} listed), {len(albums)} albums, "
        f"{sum(len(a.photos) for a in albums)} photos in {elapsed:.2f}s")
    return elapsed


# --------------------------------------------------------------------------- dev server

def _snapshot() -> dict[str, int]:
    out = {}
    for base in (CONTENT, TEMPLATES, STATIC, PHOTOS):
        for p in base.rglob("*"):
            if p.is_file() and p.name not in IGNORED:
                out[str(p)] = p.stat().st_mtime_ns
    site_yml = ROOT / "site.yml"
    out[str(site_yml)] = site_yml.stat().st_mtime_ns
    return out


def serve(port: int = 4000) -> None:
    from functools import partial
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

    state = {"version": str(time.time())}

    def rebuild():
        try:
            build(dev=True)
            state["version"] = str(time.time())
        except Exception as exc:  # keep serving the last good build
            print(f"  ! build failed: {exc!r}")

    rebuild()

    def watch():
        last = _snapshot()
        while True:
            time.sleep(0.8)
            now = _snapshot()
            if now != last:
                last = now
                print("  change detected, rebuilding...")
                rebuild()

    threading.Thread(target=watch, daemon=True).start()

    class Handler(SimpleHTTPRequestHandler):
        def do_GET(self):
            if self.path == "/__version":
                body = state["version"].encode()
                self.send_response(200)
                self.send_header("Content-Type", "text/plain")
                self.send_header("Cache-Control", "no-store")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
                return
            # serve from the current build directory (it is swapped on rebuild)
            self.directory = str(OUT)
            path = self.translate_path(self.path)
            if not os.path.exists(path) and not self.path.startswith("/__"):
                self.send_response(404)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.end_headers()
                self.wfile.write((OUT / "404.html").read_bytes())
                return
            super().do_GET()

        def end_headers(self):
            self.send_header("Cache-Control", "no-cache")
            super().end_headers()

        def log_message(self, *args):
            pass

    httpd = ThreadingHTTPServer(("127.0.0.1", port), partial(Handler, directory=str(OUT)))
    print(f"\n  Serving at http://localhost:{port}  (Ctrl+C to stop)\n")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n  stopped")


# --------------------------------------------------------------------------- publish / unpublish

def list_posts() -> None:
    for label, folder in (("published", POSTS), ("unpublished", UNPUBLISHED)):
        posts = sorted(p for p in folder.rglob("*.md") if p.parent != folder) if folder.exists() else []
        print(f"{label} ({len(posts)}):")
        for path in posts:
            title = read_markdown(path)[0].get("title", path.stem)
            print(f"  {path.relative_to(folder).with_suffix('').as_posix():45} {title}")


def move_post(post: str, to: str) -> None:
    """Move a post's .md file and its asset folder to `published` or `unpublished`."""
    if to not in ("published", "unpublished"):
        sys.exit("move: destination must be 'published' or 'unpublished'")
    dst_root, src_root = (POSTS, UNPUBLISHED) if to == "published" else (UNPUBLISHED, POSTS)
    rel = Path(post.strip("/").removesuffix(".md"))
    md, assets = src_root / rel.with_suffix(".md"), src_root / rel
    if not md.exists():
        where = "already " + to if (dst_root / rel.with_suffix(".md")).exists() else "not found"
        sys.exit(f"move: {rel} is {where} (see: make posts)")
    for item in (md, assets):
        if item.exists():
            target = dst_root / item.relative_to(src_root)
            if target.exists():
                sys.exit(f"move: {target} already exists")
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.move(str(item), str(target))
    parent = md.parent   # tidy up folders left empty
    while parent != src_root and parent.exists() and not any(parent.iterdir()):
        parent.rmdir()
        parent = parent.parent
    print(f"  {rel} -> {to}")


if __name__ == "__main__":
    sys.stdout.reconfigure(line_buffering=True)
    args = sys.argv[1:]
    if args and args[0] == "serve":
        serve(int(args[1]) if len(args) > 1 else int(os.environ.get("PORT", 4000)))
    elif args and args[0] == "posts":
        list_posts()
    elif args and args[0] == "move" and len(args) == 3:
        move_post(args[1], args[2])
    elif args:
        sys.exit(__doc__)
    else:
        build()
