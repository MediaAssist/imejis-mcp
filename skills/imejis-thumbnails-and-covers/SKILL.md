---
name: imejis-thumbnails-and-covers
description: Makes YouTube thumbnails, OG and link-preview images, blog headers, podcast and newsletter covers, email headers and profile banners with imejis, including one image per article generated automatically without exposing an API key. Use when asked for "a thumbnail", "an OG image", "link preview", "a share image for every blog post", "blog header", "YouTube banner", "LinkedIn/X cover" or "podcast cover".
---

# Thumbnails, link previews and covers

Read `imejis-api` and `imejis-brand-kit` first. Build and check with
`imejis-design-authoring`; render URLs and keys are in `imejis-render-api`.

## The kinds

Sizes are the guide's slugs (`get_design_guide`, "Common canvas sizes").

| Kind                        | Size slug                                                              | Seen at                         | What makes it work                                     |
| --------------------------- | ---------------------------------------------------------------------- | ------------------------------- | ------------------------------------------------------ |
| YouTube thumbnail           | `youtube-thumbnail`                                                    | about 360px wide, beside rivals | Three to five words, one face or object, high contrast |
| Link preview (OG)           | `og-image`                                                             | a card in Slack, X, LinkedIn    | The page title, the brand, nothing tiny                |
| LinkedIn link post          | `linkedin-link`                                                        | the feed                        | The OG design, as a variation                          |
| Blog header                 | `blog-header`                                                          | the top of the article          | The title or a calm visual                             |
| Email header                | `email-header`                                                         | an inbox, often with images off | Logo and one line; never the only copy                 |
| Channel and profile banners | `youtube-banner`, `linkedin-cover`, `twitter-header`, `facebook-cover` | cropped differently per device  | All text in the centre                                 |
| Podcast or newsletter cover | `instagram-post` (square)                                              | as small as 60px                | The name, big, and nothing else                        |

Large canvases can exceed the plan's render cap: check `get_render_entitlement`
`limits.maxResolution` before building a `youtube-banner` or anything wider
than it allows.

## Workflow

```
Thumbnail or cover:
- [ ] 1. Read the brand kit
- [ ] 2. Reuse a design of this kind (list_designs by name; an off-brand one is a reason to build), or build one on the right slug
- [ ] 3. Preview with the longest real title; read warnings
- [ ] 4. Check it at the size it is seen (see "Check it small")
- [ ] 5. Fix in one update_design; preview again
- [ ] 6. Render; or, for one-per-page images, set up the wiring below
```

## Check it small

Each of these is judged at a fraction of its size. Preview with
`maxDimension` near the real viewing size and look: `preview_design` with
`maxDimension: 360` for a thumbnail, `400` for an OG card, `200` for a podcast
cover. If you can resize images locally, shrink the full preview instead and
save a render. If
the words are not readable there, they are not readable anywhere it matters.

## One image per article, automatically

A blog, docs site or podcast feed needs a fresh image per page, and nobody
should open the editor for each one. Build **one** `og-image` design with
`title`, `category` and `author` dynamic (`autoResize` on `title`, the long
one). LinkedIn, Slack and X all read the same `og:image`, so no extra sizes
are needed. Two patterns that hold up with any copy:

- the category as a **pill** that follows its text (a text layer with
  `backgroundColor`, `padding`, `borderRadius` and `autoWidth`), placed above
  the title rather than beside it;
- fixed words ("by") as their own static layer, so the dynamic field holds
  only the name.

A render URL embeds an API key, so it must not go into a public `og:image`
tag. Two safe ways to wire it, in order of preference:

1. **At publish time.** The site's build step or CMS hook makes one HTTP
   call per article (shape in `imejis-render-api`, "Calling it over HTTP"),
   with a key created for the site (`create_api_key`, named for it):

   ```
   POST https://render.imejis.io/v1/<renderCode>?format=png&delivery=hosted
   api-key: <the site's key>
   { "title.text": "<title>", "category.text": "<category>", "author.text": "<author>" }
   ```

   It stores the returned `url` on the article and writes it into `og:image`
   and `twitter:image`; it re-renders only when those values change, and fails
   the build on a non-200 or a non-empty `x-imejis-warnings` header. Send
   every key every time: a key left out prints the design's sample text.

2. **On request.** A route on the site's own server takes the crawler's
   request, calls the render URL with the key and the page's values, and
   returns the image. Every crawl is a render, so cache the response.

Test with the longest title on the site, not the shortest.

## YouTube thumbnails

- Seen at 360px beside other videos: one subject, three to five words, a
  `fontSize` of at least 120 on the 1280×720 canvas.
- Leave the bottom-right corner clear, about 220×80px; the video length
  covers it.
- Two or three versions to compare (other words, another crop) are overrides
  on one design, not three designs.
- A face or product photo is the user's own (`upload_file`); never a stock or
  AI face presented as the creator.

## Banners and covers

Phones and desktops crop banners differently. Put the name and any text in the
middle third of the width and the middle half of the height, and let the
background carry the edges. Preview, then judge only that centre area: if it
still says what it must, it is right.

## Hand back

The image URL; or, for one-per-page images, the design id, the override keys
the site must fill and which of the two wirings to use. Add the design name so
the next one starts from it.
