---
name: imejis-stories
description: Makes vertical 9:16 images with imejis — Instagram and Facebook Stories, WhatsApp Status, Reels and Shorts covers, TikTok covers, story sequences, and the story version of an existing post, keeping text out of the areas the apps cover. Use when asked for "a story", "a status", "a Reel/Shorts/TikTok cover", "a vertical version", "9:16" or "story frames for our launch".
---

# Stories, Status and vertical covers

Read `imejis-api` and `imejis-brand-kit` first. Mechanics live in
`imejis-design-authoring` and `imejis-bulk-and-sizes`. This skill is what is
different about a full-screen vertical image.

## New design or a variation?

- **A story version of a post that exists** is a variation on that post's
  design: `create_design_variation` with `variationId: "instagram-story"` (or
  `facebook-story`, `youtube-shorts`, `tiktok-cover`) and that slug's size
  from the guide. The copy stays shared, so the post and its story never
  drift apart.
- **A story with no post behind it** is its own design on the
  `instagram-story` size (1080×1920). WhatsApp Status, Facebook Stories, Reels,
  Shorts and TikTok covers all use that same canvas, so one design covers them
  all.

## Keep the edges clear

Each app draws its own interface over the image: the profile row and progress
bar at the top, the reply box, caption and buttons at the bottom. Text placed
there is covered. On 1080×1920:

| Zone                                    | Keep text, logos and faces out of                      |
| --------------------------------------- | ------------------------------------------------------ |
| Top                                     | the first 250px                                        |
| Bottom, Stories and Status              | the last 340px                                         |
| Bottom, Reels, Shorts and TikTok covers | the last 670px, and 120px on the right for the buttons |

Keep 60px clear at the left and right as well. These are the zones Meta
gives for Stories and Reels; TikTok's are similar.

Backgrounds, photos and decoration may run to the edges. After a variation's
reflow, check the zones first, top and bottom: the reflow keeps each layer's
distance from the nearest edge, which puts a logo under the profile row and a
button under the reply box. It also does not scale type and can leave a
full-bleed background short of the edge. Fix both in the variation's
overrides; shifting the whole feed layout down into the safe band is often
the quickest fix.

A Reels or Shorts cover is also shown cropped on the profile grid. Keep its
title inside the middle 1080×1350 so it survives that crop.

## Layout that works full-screen

- **Big type.** A frame is on screen for three to five seconds. Headlines of
  80–120px read at a glance; body text under about 40px is skipped.
- **One message per frame.** A second idea is a second frame.
- **Room for a sticker**, only on the frames that get one. If the user will
  add a link, poll or countdown in the app, keep a clear block of about
  600×200 in the lower middle of that frame, above the bottom zone; other
  frames use the space.
- **WhatsApp Status has no link stickers.** A link goes in the status caption,
  so a WhatsApp version of a "tap the link" frame says "Link in the caption"
  instead. That is one override on the same design, not a new design.
- **WhatsApp Status recompresses images.** Thin type and fine detail blur;
  strong colour blocks and heavy weights survive.

A headline that fits any copy (fonts and colours come from the brand kit;
check the text colour passes 4.5:1 on its background):

```json
{
  "id": "headline",
  "key": "headline",
  "type": "text",
  "dynamic": true,
  "position": { "x": 80, "y": 640 },
  "size": { "width": 920, "height": 420 },
  "properties": {
    "name": "Headline",
    "text": "Launch week starts now",
    "fontFamily": "<heading_font>",
    "fontWeight": 800,
    "fontSize": 110,
    "color": "<ink>",
    "autoResize": true,
    "minFontSize": 64,
    "maxFontSize": 120,
    "textAlignment": "center",
    "verticalAlignment": "center",
    "lineHeight": 1.05
  }
}
```

## Workflow

```
Story:
- [ ] 1. Read the brand kit
- [ ] 2. Variation of an existing post, or a new 9:16 design
- [ ] 3. Preview the frame with the longest copy; check safe zones, line breaks, sticker block; read warnings
- [ ] 4. Fix in one update_design, preview again
- [ ] 5. Render: one frame with get_stored_image_url, a sequence with bulk_export
- [ ] 6. Hand back URLs in posting order, with what to add in the app
```

## A sequence of frames

A launch or event in stories is three to six frames: the hook, two to four
points, the ask. Build one design with dynamic text and a `step` text layer
("2/5"), then one `bulk_export` with one item per frame in order. Results come
back in that order, which is the order to post them. A frame with a different
layout is a different design in the same `bulk_export`.

## Hand back

The image URL per frame in posting order, and for each frame what to add in
the app (a link sticker, music, a poll). The image is static: movement, music
and stickers are added in the app, and saying so up front saves a round trip.
