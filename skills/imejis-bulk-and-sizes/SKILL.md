---
name: imejis-bulk-and-sizes
description: Puts one imejis design on many canvas sizes and renders many images in one call. Use when asked for "all the platform sizes", "a story version", "an image per row/customer/product", "500 personalized images", an ordered set of slides, or any batch export. Covers design variations (the multi-size model), bulk_export and the quota arithmetic of a batch. For a saved carousel the imejis app keeps, use imejis-carousels.
---

# Many sizes, many images

Read `imejis-api` first. Two different problems here, often asked for together:

- **Sizes** — the same content on a different canvas (square, story, wide).
  Solved by _variations_ on one design.
- **Volume** — many images in one call, same or different data. Solved by
  `bulk_export`.

## Sizes: one design, several canvases

Dimensions are fixed when a design is created, so you cannot resize at render
time. Instead a design carries extra canvas sizes in `design.variations`, each
**linked** to the master rather than copied: a variation stores only what
differs at that size and inherits everything else, so editing the master still
flows into every size that did not diverge.

**Add a size with `create_design_variation`, not `update_design`.** It reflows
the master's layout onto the new canvas for you — each component keeps its edge
margins or its centring and scales aspect-locked — and returns the variation id.
Hand-writing the overrides is how you get a story layout with everything bunched
at the top.

That reflow is a **starting point**, not a result. It moves and resizes layers;
it does not scale font sizes, letter spacing, borders, corner radii or
shadows, a full-bleed background can shift instead of stretching, and layers
inside a card can drift apart from the card. The bigger the change in scale
or shape, the more of that you fix by hand: set per-size `fontSize` and
border values in the variation's overrides, and re-anchor grouped layers
together. Call `preview_design` with
`variation: "<id>"` and nudge the overrides with `update_design`.
`delete_design_variation` removes a size.

Two things that bite:

- **Overrides are keyed by the master component's `id`**, not its `key`, and
  they are sparse — leave a field out and it inherits.
- **A variation id is public.** It is the slug in `?variation=`, so use a
  conventional one (`instagram-story`, `og-image`) rather than something opaque.
  Changing it later changes that size's URL, and the old URL falls back to the
  master instead of 404ing.

A layer that belongs to only one size is still a **master component** with
`visible: false`, turned on by that size's override — and it needs a sensible
position on the master canvas, because that is what the reflow measures from.
Park it off-canvas on the master and every size inherits the offset and renders
it off-canvas too.

Render a size by passing `variation` to `export_design`, `preview_design`,
`get_render_url` or `get_stored_image_url`, or `?variation=<id>` on the URL.
Every size is listed in `get_design_render_config`. Dynamic fields are shared
across sizes, so one data payload fills the whole set.

## Volume: `bulk_export`

One call, a stored URL per item, in order. It covers four shapes through the
same `items` array:

- **Same design, several sizes** — repeat `designId`, vary `variation`.
- **Same design, different data** — repeat `designId`, vary `overrides`.
  Personalized cards, A/B copy, a row per record.
- **Different designs together** — a different `designId` per item.
- **An ordered set of slides** — one item per slide, in order. `results`
  preserves that order (`result[i]` ↔ `items[i]`), so the array _is_ the
  sequence. Slides can be the same design with different data, or different
  designs. This is also the render step for a saved carousel — see
  `imejis-carousels`, which owns the stored object and the slide values.

Request-level `delivery`, `format`, `quality` and `expiresIn` are defaults; any
item may override `format`, `quality`, `variation` and `overrides`. Each item
takes its own format, so a PDF carousel is one `pdf` item per page.

**Do not loop `export_design` or `get_stored_image_url` for a set.** One
`bulk_export` is the same number of metered renders, one round trip, and it
comes back ordered.

### Partial failure is normal

A failed item does not abort the rest. `results` carries
`{ index, designId, success, url | error, warnings? }` per item plus a
`summary`. Read it item by item:

- Report the count that succeeded and the count that failed, never "done".
- A failed item has an `error`; re-send just that item rather than the batch.
- Per-item `warnings` are per-item — a missing font on item 3 says nothing
  about item 4.

There is a per-call item cap; for more than that, split across calls. The tool
description carries the current number.

### Without MCP

The same batch is available over HTTP for a service that is not an MCP client:
POST `{ "items": [ { "designId": "..." } ] }` with an `api-key` to `/bulk` on
the render host — the sibling of the `/v1/<id>` render URL that
`get_design_render_config` returns. Same request shape, same ordered `results`.

## Quota arithmetic, before you start

**N items is N metered renders.** A 200-row personalization run is 200 renders,
and a four-size set across 50 products is 200 renders. There is no bulk
discount — `bulk_export` saves round trips, not quota.

So before any batch: `get_all_quota_usage` and `get_credit_balance`
(`imejis-account`). If the batch does not fit, say so with the two numbers
before spending anything. Half a batch is usually worse than none, because the
user cannot tell which half.

Prove the design first. Render **one** item, look at it, read its `warnings`,
then run the batch. A missing font found on item 1 costs one render; found on
item 200 it costs 200.
