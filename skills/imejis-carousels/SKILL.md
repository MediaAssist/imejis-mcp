---
name: imejis-carousels
description: Builds and edits a saved imejis carousel, the multi-slide sets the imejis app keeps under "my carousels", started from a ready-made carousel group. Use when asked to "fill in the carousel slides", "what carousels do we have", "edit slide 3", or to start from one of the ready-made carousel sets. For writing a carousel post from a topic, start with imejis-carousel-posts.
---

# Saved carousels

Read `imejis-api` first.

A carousel in imejis is a real stored object, not just a batch of renders. Two
things, and keeping them apart is the whole skill:

- A **carousel group** is an imejis-authored set of slide templates: a platform,
  one canvas size for every slide, and an ordered list of slide templates with
  role labels ("hook", "point", "CTA"). Nobody but an imejis admin creates
  these, and only published ones are visible to you.
- A **carousel** is the user's own copy of a group, cloned when it is created,
  holding the field `values` they filled in per slide. This is what the app
  lists, and the only one you can create, edit or delete.

If the user wants an ordered set of images that is not one of these — slides
they designed themselves, a per-product batch — that is not a carousel object
at all. Go to `imejis-bulk-and-sizes`.

## The loop

1. **`list_carousel_groups`** — what the user can start from. Filter by
   `platform` or `nameContains` rather than paging. If nothing fits, say so:
   you cannot author a new group.
2. **`get_carousel_group`** — the ordered slide templates, each with its role
   label and whether it is required or repeatable. Read this when you need to
   know what each slide is _for_ before writing copy into it.
3. **`create_carousel`** with the group id and a `name`. The group's slides are
   cloned in, with its prefilled content where it has any. Costs no quota.
4. **`update_carousel`** to fill in the slide values.
5. Render it — see below. That is the only step that costs anything.

`list_carousels` is the user's existing carousels, `get_carousel` reads one with
its slides and values, `delete_carousel` removes one.

## `update_carousel` replaces the whole slide array

Same trap as `update_design`, and worth saying twice because a carousel has no
version history to recover from.

`slides` is not a patch. Read with `get_carousel`, change what you need, and
send **every** slide back — each one keeping its `slideTemplateId` and
`templateDesignId` exactly as you read them. A shorter array deletes the slides
you left out, and `delete_carousel` and a truncated `update_carousel` are
equally unrecoverable.

To rename only, send `name` and omit `slides` entirely.

Slide `values` are keyed like render overrides — `{ "headline.text": "..." }`.
A bare field name addresses nothing here either.

## Rendering a carousel

There is no one-call render, because a slide references a **template**, not a
design, and the render tools take designs. The path:

1. `get_carousel` — the slides in order, each with a `templateDesignId` and its
   `values`.
2. `create_design_from_template` on each distinct `templateDesignId` — this
   gives you designs you own. Reuse one design across slides that share a
   template; the per-slide difference is data, not layout.
3. One `bulk_export`, one item per slide **in slide order**, each item's
   `designId` being the design from step 2 and its `overrides` being that
   slide's `values`.

`bulk_export` preserves order, so `results[i]` is slide `i`. That ordering is
the deliverable — a carousel whose slides are shuffled is worse than no
carousel. See `imejis-bulk-and-sizes` for the per-item failure handling, which
matters more here: slide 4 failing silently leaves a set that reads as complete.

Every slide is one metered render. A 10-slide carousel is 10 renders; check
quota first if it is a batch of carousels.

## What you cannot do

- **Create, edit, publish or delete a carousel group**, or add, reorder or
  remove its slide templates. Those are admin actions on the imejis dashboard
  and are not exposed here, even if the user holds an admin role. If a group is
  wrong or missing, that is a request for a person, not a task you can do.
- **Change a slide's layout.** A slide's canvas and components come from its
  template. To change the design, instantiate it
  (`create_design_from_template`) and edit the design — but that new design is
  yours, not the carousel's: the carousel still points at the template.
- **Resize a carousel.** Every slide uses the group's one canvas size.
