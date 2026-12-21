---
name: imejis-social-posts
description: Plans and makes social feed posts with imejis for Instagram, LinkedIn, Facebook, X, Threads and Pinterest — announcements, tips, quotes, stats, launches, hiring, events, testimonials, weekly series and captions. Use when asked to "make a post", "design an Instagram/LinkedIn post", "a graphic for our announcement", "a week of posts", or "the same post for every platform". Stories go to imejis-stories, multi-slide posts to imejis-carousel-posts.
---

# Social feed posts

Read `imejis-api` and `imejis-brand-kit` first. This skill decides **what** to
make. Building and checking a design is `imejis-design-authoring`, sizes and
batches are `imejis-bulk-and-sizes`, getting the image out is
`imejis-render-api`.

## Think in series, not single posts

Accounts post the same few kinds of thing again and again. Each kind is **one
design** with its changing parts marked `dynamic`, and every later post of that
kind is a render with new overrides, not a new design. That is what keeps a
feed consistent and makes next week's post one call. So before building,
`list_designs` with `nameContains: "Post —"` for a design of the same kind
(check `list_templates` too, but read the names: its matches are loose), and name
what you build for the kind: `Post — Tip`, `Post — Quote`, `Post — Launch`.

| Kind         | The one thing it shows           | Dynamic keys (typical)                             |
| ------------ | -------------------------------- | -------------------------------------------------- |
| Announcement | A short headline                 | `headline`, `sub`, `date`                          |
| Tip          | One idea in a sentence           | `eyebrow`, `headline`, `body`, `number`            |
| Quote        | Someone's words, with credit     | `quote`, `author`, `role`, `photo`                 |
| Stat         | One big number and what it means | `metric` (a `metric` component), `label`, `source` |
| Launch       | The product and what is new      | `headline`, `screenshot`, `cta`                    |
| Hiring       | The role and where to apply      | `role`, `location`, `cta`                          |
| Event        | What, when, where                | `title`, `date`, `speaker`, `photo`, `qr`          |
| Testimonial  | A real customer's words          | `quote`, `name`, `company`, `rating`               |

A quote or testimonial is a real person's real words, used with permission.
Never write one, and never put a stock or AI-generated face next to it.

## Sizes

Choose the master canvas for where the post is seen most. Use the guide's
size slugs (`get_design_guide`, "Common canvas sizes") as variation ids:

| Platform           | Size slug            | Pixels                                          |
| ------------------ | -------------------- | ----------------------------------------------- |
| Instagram, Threads | `instagram-portrait` | 1080×1350 (4:5 takes the most room in the feed) |
| LinkedIn           | `linkedin-post`      | 1200×1350                                       |
| Facebook           | `facebook-post`      | 1080×1080                                       |
| X                  | `twitter-post`       | 1600×900                                        |
| Pinterest          | `pinterest-pin`      | 1000×1500                                       |

The first size is the design's master and renders as variation `master` (or
with no `variation`); the slug only names it.

"For every platform" is one design with a **variation** per extra size
(`create_design_variation` with `variationId` set to the slug), not one design
per platform. The copy is shared across sizes, so one override payload fills
the whole set. Preview each size after its reflow and expect to fix it: the
reflow does not scale type, borders or shadows, and a grid of cards loses its
even margins and gaps. Re-set them in that size's overrides
(`imejis-bulk-and-sizes`).

## Layout that works in a feed

- **Readable at a third of its width**, which is how a feed shows it. On a
  1080px canvas, headline text under about 48px is not read.
- **One focal point**: the headline, the number or the photo.
- **Eight words or fewer in the headline.** The caption carries the rest.
- **Logo small, same corner, same height** on every post of a series.
- **One highlighted word** with a `textPatterns` rule. Colour the word
  `accent` only if it reaches 4.5:1 on the background; otherwise give the
  rule an `accent` (or `primary`) background with `ink` text, a highlighter
  pill, which works with any palette.
- **`autoResize` on every text layer whose copy changes**, so a long headline
  shrinks instead of being clipped.

## One post

```
Post:
- [ ] 1. Read the brand kit
- [ ] 2. Reuse a series design, or build one (imejis-design-authoring)
- [ ] 3. Preview with the real copy; read warnings; fix in one update_design
- [ ] 4. Add variations if more than one platform; preview each
- [ ] 5. Render (get_stored_image_url, or bulk_export for several sizes)
- [ ] 6. Hand back the URL(s) and the caption
```

## A week of posts

1. Agree the plan in one message first: date, kind, headline, caption.
   Changing a line of text is free; re-rendering is not.
2. Reuse or build one design per kind in the plan. Preview each kind with the
   **longest** headline in the plan.
3. One `bulk_export` for the week, one item per post and size, each with its
   overrides (up to 25 items per call):

   ```json
   {
     "items": [
       {
         "designId": "<Post — Tip>",
         "overrides": {
           "headline.text": "Batch your previews",
           "number.text": "01"
         }
       },
       {
         "designId": "<Post — Tip>",
         "overrides": {
           "headline.text": "Name every layer",
           "number.text": "02"
         }
       },
       {
         "designId": "<Post — Launch>",
         "variation": "linkedin-post",
         "overrides": { "headline.text": "Charts are here" }
       }
     ]
   }
   ```

4. Read each result's `success` and `warnings`. Hand back, per post: the date,
   the image URL(s), the caption. Report failed items by number rather than
   calling the week done.

## Captions

Write the caption with the image, in the kit's voice: a first line that works
alone (it is all most people see before "more"), the point, one call to
action. For several platforms, write one caption each: LinkedIn takes a few
short paragraphs, Instagram wants the point in the first line, X has its
length limit. No hashtags unless the user asks or their recent posts use them;
then three to five, at the end.

With no product screenshot, show the product with what imejis can draw (the
real components a post is about, a `metric`, a short `table`) or with type
alone. Never a fake screenshot.
