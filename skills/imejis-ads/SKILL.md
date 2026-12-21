---
name: imejis-ads
description: Makes paid-social and display ad creatives with imejis for Meta (Facebook, Instagram), TikTok, LinkedIn, Pinterest and banners — a set of different ad ideas, every placement size, A/B copy and languages as overrides, honesty rules and a test plan. Use when asked to "make ads for my product/app/site", "ad creatives", "Meta ads", "static ads", "ads like my competitors run", "remake this ad for us" or "translate our ads".
---

# Ad creatives

Read `imejis-api` and `imejis-brand-kit` first. Building and checking each ad
is `imejis-design-authoring`, sizes and batches are `imejis-bulk-and-sizes`,
URLs are `imejis-render-api`. This skill is what makes a set worth spending
money on: different ideas, honest claims, every placement, and variants that
stay one design.

## Workflow

```
Ad set:
- [ ] 1. Brief: product, offer, prices as charged, URL, markets, pictures
- [ ] 2. References: structure of each, in one sentence (if there are any)
- [ ] 3. Pick 6 to 10 ideas; show the list if the user wants to steer
- [ ] 4. Build each ad on the feed size; preview; fix; preview
- [ ] 5. Add placement sizes as variations; preview each
- [ ] 6. Variant table (A/B copy, languages); count renders; check quota
- [ ] 7. Render one item, look, then bulk_export the rest
- [ ] 8. Hand back per ad: idea, reference, URLs, ad copy; plus a test plan
```

## 1. Brief

From the user or their product page: what it is and for whom; the offer and
prices **exactly as charged**; the landing URL; countries and languages; the
brand (from the kit); pictures of the product (store screenshots, screens of
the site, product photos), stored with `upload_file`. Ask only for what blocks
you.

Check `get_render_entitlement` once. Its `tier` is a number from 0 (free) to 3
(unlimited), and `list_component_types` gives each component's `tier` on the
same scale. A component above the account's tier renders with an upgrade
watermark, which no ad can carry.

## 2. References

If the user names competitors or pastes ads, write one sentence per ad on how
it is **built**: the background, the blocks top to bottom, what the headline
does (asks, counts, offers, claims), what carries the proof, how many words.
An ad that has run for months is a better reference than one that started
last week, because the advertiser kept paying for it; an ad library connector,
if one is attached, shows that.

| Take from a reference                | Never take                                |
| ------------------------------------ | ----------------------------------------- |
| What sits where, and what is biggest | Their picture, screenshot or illustration |
| What the headline does               | Their words, even reworded                |
| What carries the proof               | Their logo, colours or signature look     |

Side by side, the user's ad must read as the same kind of ad from another
company.

## 3. Ideas

A set tests **different ideas**, not one picture with new words. Six to ten is
the default; the user's number wins. Each ad has
one idea, a headline of about eight words and one proof:

| Structure                        | Proof carried by                                                                                               |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Headline over the product screen | `image` of a real screenshot                                                                                   |
| One big number                   | a large `text` layer in the brand font (a `metric` draws its number in the default face)                       |
| Us vs the old way                | `table`, two columns, three to five short rows; size the box to the rows, since rows do not stretch to fill it |
| Price or offer poster            | `text` with a `textPatterns` highlight                                                                         |
| A question, then the answer      | `text`, the answer highlighted (accent as text only if it passes 4.5:1)                                        |
| A real customer's words          | `text` + `rating`, only with permission                                                                        |
| What you get                     | short `text` lines or a borderless `table`                                                                     |
| A result over time               | `chart`, real data only                                                                                        |

## 4–5. Build, then sizes

`create_design` on the feed size with keys that name the parts: `headline`,
`sub`, `proof`, `cta`, `logo`. Every text layer whose copy changes per variant
or language is `dynamic` with `autoResize`, because translations and A/B copy
run longer; fixed brand text stays static. Preview, look, fix. Then add the
placements as variations (`variationId` = the guide's slug):

| Placement                          | Size slugs                                                     |
| ---------------------------------- | -------------------------------------------------------------- |
| Meta feed (Facebook, Instagram)    | the 1080×1350 master (`instagram-portrait`), `instagram-post`  |
| Stories, Reels, TikTok             | `instagram-story`; keep the edges clear (`imejis-stories`)     |
| LinkedIn sponsored content         | `linkedin-square`, `linkedin-link`                             |
| Pinterest                          | `pinterest-pin`                                                |
| Display banners (300×250, 728×90…) | a separate design per shape; a banner is not a reflow of a 4:5 |

## 6–7. Variants and languages

A new headline or a new language is an **override set** on the same design,
never a duplicate design. Keep the variants in one table (ad, variant,
language, every key), count the renders (8 ads × 2 sizes × 3 languages = 48),
check `get_all_quota_usage` and say the number. Render the longest language
once and look: `autoResize` shrinks long copy, and a headline that shrank too
far needs shorter words, not a smaller box. Look for missing characters too: a
custom brand font may lack accented letters, other scripts or symbols such as
✓, and the renderer swaps in another face without a warning. Then `bulk_export` the rest, 25
items per call:

```json
{
  "items": [
    {
      "designId": "<A01>",
      "filename": "A01-feed-en",
      "overrides": {
        "headline.text": "Plan a week of meals in 2 minutes",
        "cta.text": "Try it free"
      }
    },
    {
      "designId": "<A01>",
      "filename": "A01-story-de",
      "variation": "instagram-story",
      "overrides": {
        "headline.text": "Eine Woche Essen in 2 Minuten planen",
        "cta.text": "Kostenlos testen"
      }
    }
  ]
}
```

`filename` comes back on each result row, which keeps 48 URLs matched to their
ads.

## 8. Hand back

Per ad: the idea, the reference it follows, the URL per size and language, and
the primary text, headline and link for the ads manager. Offer
`create_template_from_design` for the ads the user keeps, so the next round
starts from them.

Add a short test plan: one ad set per idea, equal budgets, about a week each,
judged on the user's own purchases or sign-ups rather than clicks. A
competitor's long-running ad shows the advertiser kept it, not that it made
money.

## Rules that do not bend

These protect the user's ad account and reputation, so hold them even when
asked otherwise; say why instead.

- Every number comes from a source with a date; estimates say "est.".
- Prices and offers exactly as charged; a deadline only if one exists.
- No invented people, reviews, quotes, results or customer logos.
- No stock or AI-generated people presented as customers.
- Plain words that survive translation: no puns, no hype.
- Look at every preview before calling an ad done.
