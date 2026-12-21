---
name: imejis-design-authoring
description: Builds or edits an imejis design document with the create, edit and preview loop, layer naming and the mistakes that render broken images with a 200. Use whenever a design is created or changed — "make an image/graphic/card", "change this design", "fix the headline", "move the logo". When the request names a kind of image (post, story, ad, carousel, thumbnail, chart, certificate), load the matching use-case skill too.
---

# Authoring an imejis design

Read `imejis-api` first. Read `get_design_guide` before you write a document —
it owns the component format and this skill does not repeat it. What follows is
the order of operations and the things that go wrong.

## Before you create anything: don't

A design that differs from an existing one **only in its text** is not a new
design. It is the same design rendered with an override, which is the whole
point of the product. Call `list_designs` (and `imejis-templates` for the
template library) and check. `list_designs` filters by name only, which is why
the use-case skills name designs for their kind (`Post — Tip`,
`Carousel — <series> — Body`): search by that name. Create a new design only
when the layout genuinely differs.

Getting this wrong fills the user's account with near-duplicates that all have
to be edited separately the next time the brand changes.

## The loop

1. **`get_design_guide`** — the document format and the failure modes. Always,
   even when you think you remember it. It is long (tens of KB); if your host
   cuts the tool result, read the `guide://v2` resource or the saved output in
   parts rather than working from memory.
2. **`list_fonts` / `list_my_fonts`** — so every `fontFamily` you write is real.
   A made-up family does not error; it falls back and the render just looks
   wrong. `list_my_fonts` is the user's own uploads (see `imejis-assets`).
3. **`list_component_types`** — if you are using anything beyond text, image and
   basic shapes. It returns property specs, defaults and a ready-to-render
   sample design per type, which is faster and more reliable than guessing
   property names.
4. **`create_design`** with `name`, `width`, `height`. Pick the canvas from the
   target platform; the guide lists the conventional sizes.
5. **`update_design`** with the full document and a short `label` describing the
   change. The edit publishes immediately and the label is what makes the
   version history readable later — and what `rollback_design` undoes.
6. **`preview_design`** — and **look at the image that comes back**. Then read
   `warnings`.

Iterate 5 and 6. Stop when the image is right, not when the JSON is valid.

To edit an existing design, the loop is `get_design` → modify the returned
object → `update_design` (whole document, with a `label`) → `preview_design`.
`duplicate_design` first if the user might want the original back;
`delete_design` is not reversible.

## Step 6 is the one that gets skipped

JSON that validates renders a broken image surprisingly often: text clipped by
its box, two layers on top of each other, a dark headline on a dark panel, a
logo stretched because `imageSize` was left at the default. None of that is
visible in the document and none of it raises an error.

Look at the preview. Read `warnings`. Only then report the design as done.

## Name the two identifiers

Every component carries two names and both matter:

- **`key`** — unique, meaningful, snake_case: `headline`, `metric_value`,
  `cta_button`. This is the handle render-time overrides address, so it is a
  public API someone will write code against. Never `text_1`, never a
  duplicate, never the default.
- **`properties.name`** — the label in the editor's Layers panel: `Headline`,
  `CTA Button`. A human opens this design later and needs to find things.

Keep `id` unique too; reusing the `key` value as the `id` is fine.

## Mark what varies

A field only becomes overridable if its component carries `dynamic: true`. This
is an authoring decision that cannot be fixed at render time, so decide it now:
anything the user described as changing per post, per customer or per record
gets `dynamic: true` and a stable `key`. `imejis-render-api` covers what
happens next.

## Layout rules worth following

- **40–80px margins** on a 1080px canvas. Social platforms crop, and the outer
  band is where they crop.
- **`position` is the top-left corner.** To centre something, compute
  `x = (canvasWidth - width) / 2`. Setting `anchor: "cc"` does not move the
  layer — it is an editor hint for snapping and for how the layer reflows
  across sizes.
- **Array order is z-order.** Later components draw on top. Background
  decorations, then panels, then text and images, then the CTA.
- **Auto-resize any text whose length varies.** Set `autoResize` with
  `minFontSize` / `maxFontSize` rather than hoping the supplied copy is short.
  A headline that is a dynamic field always varies.
- **4.5:1 contrast minimum** on anything meant to be read. Thumbnails get seen
  at 200px wide.
- **One focal point.** A card that says two things at feed size says neither.
- **Data components draw their own text** (`metric`, `chart` and the other
  chart types) in the renderer's default face, and they take no font family;
  a `fontFamily` set on them is ignored without a warning. When a big number
  must be in the brand font, set it as a `text` layer and keep the component
  for the shape (bars, a sparkline). Check a `table`'s typography in the
  preview before relying on it.
- **Line breaks are yours to check.** `autoResize` fits the box but can break
  at a hyphen ("on-" / "brand") or leave one word alone on the last line. Fix
  it with other words or an explicit line break in the copy, then preview the
  shortest and the longest copy the design will get.
- **A pill or badge is one text layer**: `backgroundColor`, `padding` and
  `borderRadius` on the text, with `autoWidth` so the pill follows the copy.
- **`background` is an object**, never a string: `{ "color": "#0f172a" }`.

## Quota discipline

Ten preview iterations are ten renders off the user's plan. Batch your fixes:
change the three things you can see are wrong in one `update_design`, then
preview once. For an unattended or high-volume run, check `get_all_quota_usage`
first (`imejis-account`).

## Then what

- Needs to be driven by data or embedded in a page → `imejis-render-api`
- Needs every platform size, or is a carousel → `imejis-bulk-and-sizes`
- Someone else needs to see it → `imejis-publishing`
- Needs the user's logo or font → `imejis-assets`
