---
name: imejis-brand-kit
description: Captures a brand once (logo, colours, fonts, voice) as a Brand kit design in the imejis workspace and reuses it in every image. Use when asked to "use my brand", "make it on-brand", "match our website", "set up my brand", and as the first step of any post, story, ad, carousel, thumbnail or data graphic when the brand is not settled yet.
---

# The brand kit

Read `imejis-api` first. Every use-case skill (`imejis-social-posts`,
`imejis-stories`, `imejis-carousel-posts`, `imejis-ads`,
`imejis-thumbnails-and-covers`, `imejis-data-graphics`,
`imejis-personalized-images`) starts here, so the brand is settled once and
every image after it uses the same logo, colours and fonts.

imejis has no separate brand object. The kit is a **design** named
`Brand kit — <brand>` that holds the logo, the palette and the type as layers
with fixed keys. It lives in the user's workspace, a person can open and edit
it in the editor, and any later session reads it back with `get_design`. A
brand kept only in a chat is gone tomorrow.

## Workflow

Copy this checklist and tick it off:

```
Brand kit:
- [ ] 1. Look for an existing kit (list_designs, nameContains "Brand kit")
- [ ] 2. Gather what is missing (user, website, existing designs)
- [ ] 3. Upload the logo; check every font exists
- [ ] 4. Check contrast
- [ ] 5. Build the kit design and preview it once
- [ ] 6. Tell the user the values in one short table, with any contrast pairs that fail
```

### 1. Look first

`list_designs` with `nameContains: "Brand kit"`. If one exists, `get_design`
it, read the values (see "Reading the kit") and stop: do not build a second
one. If the user says the brand changed, or the website now disagrees with the
kit, show the differences and update that design once the user agrees.

### 2. Gather

Ask only for what you cannot find, in this order of preference:

1. **What the user gives you**: a logo file, hex colours, font names, a style
   guide.
2. **Their website**, if you can fetch pages. A page-to-text fetch drops the
   styling, so read the raw HTML and its stylesheets instead:
   - **logo**: the header `<img>`, the JSON-LD `logo`, `apple-touch-icon`, or
     `/icon*.png`, preferring the largest square PNG or SVG;
   - **colours**: the CSS custom properties (`--primary`, `--accent`,
     `--background`…) of the light theme, converted to hex (many are HSL);
   - **fonts**: the `font-family` of headings and body, and the Google Fonts
     or `@font-face` links that load them;
   - **voice**: a few sentences of the home page copy.
3. **Their existing imejis designs**: `list_designs`, then `get_design` on the
   two most recent, for the fonts and colours they already chose.

Settle these slots, and only these. They are also the layer `key`s in the kit:

| Key            | What it holds                                                                                                          |
| -------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `logo`         | An `image` layer with the hosted logo URL from `upload_file`                                                           |
| `logo_light`   | Optional: a version that reads on dark backgrounds                                                                     |
| `primary`      | The colour people recognise the brand by                                                                               |
| `accent`       | One colour for highlights, buttons and the one word that matters                                                       |
| `ink`          | The main text colour                                                                                                   |
| `paper`        | The background of a plain card                                                                                         |
| `muted`        | Secondary text: labels, sources, footers (must still pass 4.5:1 on `paper`)                                            |
| `heading_font` | A family from `list_fonts`, and the weight to use with it                                                              |
| `body_font`    | Same rule; may equal `heading_font`                                                                                    |
| `voice`        | One line on how the brand writes ("plain, warm, no exclamation marks")                                                 |
| `style`        | One line on the brand's shapes: corner radius, border, shadow ("24px corners, 4px ink border, 8px hard offset shadow") |

### 3. Assets

`upload_file` with the logo's public `url` (or inline `data`), and use the
returned URL. Check each family against `list_fonts` (it includes the user's
own uploads; `list_my_fonts` lists only those): an unknown family does not
error, it falls back silently and every image looks slightly wrong. Check the
**weights** too. A custom font uploaded in one weight renders only that
weight, and asking for another quietly draws a different face, so record the
weight the kit's text layers use and keep to it. If the brand font is not there and the user can supply the
file, `upload_font` (`imejis-assets`); otherwise pick the closest listed family
and say which.

### 4. Contrast

Text must reach 4.5:1 to be read on a phone. Check each pair a design will
use: `ink` on `paper`, `ink` and white on `primary`, `ink` on `accent`, and
`primary` as text on `paper`. Note the pairs that fail and tell the user: a
brand colour that fails as a text background is kept for shapes, panels and
highlights, with `ink` text on it.

### 5. Build it

`create_design` named `Brand kit — <brand>` at 1920×1080 (the guide's
`presentation` size), then one `update_design` whose document has a
`background` of `{ "color": <paper> }` and, in this order:

- the `logo` image (and, only if there is one, `logo_light` on an `ink`
  panel);
- one swatch `rect` per colour, keyed exactly `primary`, `accent`, `ink`,
  `paper`, `muted`, each with a 2px `ink` border so a light swatch stays visible, and a
  text label beside it showing the hex (label keys are free, such as
  `primary_hex`);
- `heading_font` and `body_font` as text layers set in their own family and
  weight, each saying the family name and weight;
- `voice` and `style` as text layers.

The keys in the table are the contract every other skill reads, so use each
exactly once.

```json
[
  {
    "id": "logo",
    "key": "logo",
    "type": "image",
    "image": "https://<the upload_file url>",
    "position": { "x": 80, "y": 80 },
    "size": { "width": 240, "height": 240 },
    "properties": { "name": "Logo", "imageSize": "contain" }
  },
  {
    "id": "primary",
    "key": "primary",
    "type": "rect",
    "position": { "x": 80, "y": 520 },
    "size": { "width": 200, "height": 200 },
    "properties": {
      "name": "Primary colour",
      "fillColor": "#4F46E5",
      "borderRadius": 24,
      "borderWidth": 2,
      "borderColor": "#111827"
    }
  }
]
```

An image layer's URL is the top-level `image` field, beside `position`, not
inside `properties`.

`preview_design` once and look at it. The kit is read, not published, so one
preview is enough.

## Reading the kit

Every use-case skill starts with `get_design` on the kit and takes:

- colours from `properties.fillColor` of `primary`, `accent`, `ink`, `paper`;
- the logo URL from the top-level `image` field of `logo` (and `logo_light`);
- the families and weights from `properties.fontFamily` and
  `properties.fontWeight` of `heading_font` and `body_font`;
- `muted` from `properties.fillColor` like the other colours;
- the voice and the style line from `properties.text` of `voice` and `style`.

Kits made by hand or by an older version of this skill may differ: `paper`
may be the full-canvas background with the swatch under another key such as
`paper_swatch`, or a slot may be missing. Read what is there (the design's
`background.color` is the paper colour when no swatch is keyed `paper`), fill
the gaps from the closest value, and offer to bring the kit up to this
layout.

Write those values straight into the new design, and apply the `style` line to
cards, buttons and pills so the brand's look carries over, not only its
colours. A lighter or darker step of `primary` is fine for panels; a new hue is
not. One `accent` per image, on the one thing that matters. Before using a
colour as text, check it passes 4.5:1 on what sits behind it; a light accent
usually works as a pill or highlight behind `ink` text, not as text colour. The logo sits in the same corner at the same height on
every image of a set.

## When the brand changes

Update the kit (full document, with a `label`). Nothing else changes by
itself: a design copies the values in, and a design made from a template is
independent of it. List the designs that still use the old colours or logo and
offer to update them. For the workspace's own templates, update the source
design and `sync_template` so new designs start from the new brand
(`imejis-publishing`).
