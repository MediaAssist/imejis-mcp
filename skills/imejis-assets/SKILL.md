---
name: imejis-assets
description: Gets images and fonts into imejis so a design can use them, and explains the silent font fallback. Use when a design needs the user's logo, a photo, a product shot or a brand typeface — "use our logo", "add this image", "upload a font", "why is the font wrong", "what fonts can I use". Covers upload_file and the built-in font catalog versus custom fonts.
---

# Images and fonts

Read `imejis-api` first. A design can only reference assets imejis can reach, so
this usually comes before authoring rather than after.

## Images

An image component takes a URL in its **component-level `image` field** — not
inside `properties`. That is a common enough mistake that the design guide lists
it separately.

`upload_file` stores an image and returns a permanent URL to put in that field.
It takes either a `url` to fetch from or inline `data`, plus a `filename`.
`list_files` audits what is stored (`page`, `limit`, `nameContains`, `orderBy`),
`delete_file` removes one.

Upload rather than hot-linking when the image matters:

- A third-party URL can move, rate-limit, or start serving a 403, and the render
  then produces a design with a hole in it.
- A URL behind auth will never work — the renderer fetches it unauthenticated.

**`delete_file` breaks every design pointing at that URL.** The renders do not
error usefully; the image is just gone. Check with `list_designs` before
deleting something that looks like a logo.

## Fonts

Two catalogs, and the difference matters:

- **`list_fonts`** — the shared catalog available to everyone. Takes `search`
  and `limit`; it is large, so search rather than paging.
- **`list_my_fonts`** — the fonts this user uploaded. These are the brand
  typefaces.

Before writing any `fontFamily`, check one of the two. Use the family name
exactly as returned.

### The silent fallback

**A `fontFamily` imejis does not know does not error.** The render falls back to
a default font, returns 200, and produces an image that is subtly or completely
off-brand. It is reported in the render's `warnings` array and nowhere else.

So: a design that "looks wrong but I can't say why" is a font fallback often
enough that it is worth checking first. Render it and read `warnings`.

### Uploading a brand font

`upload_font` takes a `name` — the family name designs will reference — and the
font `files`. `list_my_fonts` confirms it landed, `delete_font` removes it.

Pick the `name` carefully: it becomes the `fontFamily` string written into every
design that uses it. Renaming later means editing each of those designs, because
the old string will silently fall back.

Check the user actually has the right to embed the font. imejis does not check,
and a licence breach ships inside every image the design renders.

## Order of operations

1. Upload the logo and any fixed imagery (`upload_file`) — you need the URLs
   before you can write the document.
2. Upload or identify the fonts (`list_my_fonts` / `upload_font` /
   `list_fonts`).
3. Author the design (`imejis-design-authoring`), referencing both.
4. Preview and read `warnings` to confirm every font and image resolved.
