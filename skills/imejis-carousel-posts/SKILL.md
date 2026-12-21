---
name: imejis-carousel-posts
description: Plans, writes and designs multi-slide carousel posts with imejis — Instagram carousels, LinkedIn document (PDF) posts, how-tos, listicles, case studies and before/after stories, choosing between a saved imejis carousel and slides designed for the job. Use when asked to "turn this into a carousel", "a LinkedIn carousel", "10 slides on X", "a swipe post" or "slides from this blog post".
---

# Carousel posts

Read `imejis-api` and `imejis-brand-kit` first. This skill writes the
carousel and picks the route; the two routes are documented already:

- `imejis-carousels`: a **saved carousel**, cloned from an imejis-authored
  carousel group and kept in the app under "my carousels".
- `imejis-bulk-and-sizes`: an **ordered `bulk_export`** of slides you design.

## Workflow

```
Carousel:
- [ ] 1. Read the brand kit
- [ ] 2. Write the slide list; get it agreed
- [ ] 3. Pick the route (saved group or own slides)
- [ ] 4. Build or reuse cover, body and end designs
- [ ] 5. Preview the body with the LONGEST and SHORTEST slide; fix; preview again
- [ ] 6. Render all slides in one ordered bulk_export
- [ ] 7. Check every result; hand back slides in order with the caption
```

## Write it before you design it

Agree the slide list first, one line per slide. Changing a line of text is
free; re-rendering ten slides is ten renders.

| Slide    | Job                                                                     |
| -------- | ----------------------------------------------------------------------- |
| Cover    | The promise in eight words or fewer, and a reason to swipe              |
| 2        | The problem or context, so the rest makes sense                         |
| 3 to N−1 | One point each: a heading of five to eight words, at most 25 more words |
| N        | The summary and one ask: follow, save, comment, visit                   |

This table is the default shape. When the user gives their own slide list or
title, theirs wins: fewer slides drop slide 2, and a ten-word title stays ten
words. Five to ten slides. A point that needs two slides is two points. Shapes that
work: a numbered list ("7 ways to…"), steps in order, myths and facts, before
and after, a case study (situation, what was done, the result with a real
number). Numbers are real and sourced; an estimate says "est.".

## Pick the route

1. `list_carousel_groups`. Filter by `platform` first, but many portrait
   groups are tagged `custom`, so if that returns nothing, list without it and
   judge by canvas size. A group fits only if its slide roles fit the slide
   list **and** its look can carry the brand kit's colours and fonts; group
   role labels are generic, so the look usually decides. If one fits, the
   layouts are done and the user can edit the result in the app. Follow
   `imejis-carousels`.
2. Otherwise design your own. Three designs cover almost every carousel: a
   **cover**, a **body** slide and an **end** slide. Every body slide is the
   same design with different overrides. Name them
   `Carousel — <series> — Cover`, `— Body`, `— End`, so the next carousel
   reuses them.

## Design the slides

- **One canvas for every slide**: Instagram `instagram-portrait` (1080×1350),
  LinkedIn `linkedin-post` (1200×1350). Mixed sizes look broken in a
  carousel.
- **Same frame on every slide**: logo, margins, a `counter` text layer
  ("3/8") and a small swipe cue on all but the last.
- **Body keys**: `counter`, `heading`, `body`, and optionally `visual` (an
  image, a `metric`, or a small `chart` or `table` when the point is a
  number). `autoResize` on every text layer.
- **Preview the body with the longest and the shortest slide's copy.** The
  longest shows overflow; the shortest shows a word alone on a line or a
  heading floating away from its text. Anchor the heading to the body
  (`verticalAlignment: "bottom"` in a box above it) so short headings stay
  close.

## Render

One `bulk_export`, one item per slide, in slide order (25 per call):

```json
{
  "format": "png",
  "items": [
    {
      "designId": "<Cover>",
      "overrides": { "headline.text": "7 ways to cut render costs" }
    },
    {
      "designId": "<Body>",
      "overrides": {
        "counter.text": "2/9",
        "heading.text": "Preview less, fix more",
        "body.text": "Change three things per update, then preview once."
      }
    },
    {
      "designId": "<Body>",
      "overrides": {
        "counter.text": "3/9",
        "heading.text": "Reuse one design",
        "body.text": "Text changes are overrides, not new designs."
      }
    },
    { "designId": "<End>", "overrides": { "cta.text": "Save this for later" } }
  ]
}
```

`results[i]` is slide `i`. Check each item's `success` and `warnings`; one
silent failure leaves a set that looks complete.

- Instagram: `png`, or `jpeg` with `quality` around 90 for smaller files.
- LinkedIn document post: set `format: "pdf"`. The render returns one PDF per
  slide. Combine them into one file if you can run code (any PDF library);
  otherwise tell the user to. The previews are the check: a PDF is the same
  render, so there is no need to render PNG copies to look at it.

## Hand back

The slide URLs in order, the caption (the cover's promise in one line, then
the ask) and the three design names for next time.
