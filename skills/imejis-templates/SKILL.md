---
name: imejis-templates
description: Finds an imejis template and starts a design from it instead of authoring from scratch. Use when asked to "use a template", "start from a template", "what templates do we have", "show me designs for X", or whenever a request could be served by something that already exists. Also explains a template versus a design.
---

# Starting from a template

Read `imejis-api` first.

A **design** is the thing that renders. A **template** is a design marked as a
reusable starting point for the workspace: `create_design_from_template` makes a
fresh, independent design from it. Editing the new design does not touch the
template, and editing the template does not touch designs already made from it.

## Look before you build

The cheapest design is one that already exists. Before authoring anything:

1. **`list_templates`** — the workspace's reusable starting points. Takes
   `page`, `limit`, `nameContains`, `orderBy`, so search by name rather than
   paging through everything.
2. **`list_designs`** — the user's own designs, same filters. A design that
   differs from the request only in its text is not something to rebuild; it is
   something to render with an override (`imejis-render-api`).
3. **`get_template`** — the full document for one template, when you need to
   see whether the layout actually fits before committing.

## Instantiate it

`create_design_from_template` with the `templateId` returns a new design. From
there you are in `imejis-design-authoring`: `get_design` → modify →
`update_design` → `preview_design`.

Two things to do straight after instantiating:

- **Check which fields are dynamic** (`get_design_render_config`). A template
  built for overriding already has the right fields marked; one that was not
  needs `dynamic: true` adding before it can be driven by data.
- **Rename the layers if they are vague.** You inherit the template's `key`
  values, and they become the override handles for whatever you build next.

## Reading a template's render contract

`get_design_render_config` on the new design lists its dynamic fields and the
exact override keys, plus every canvas size the design carries. That is the
contract to show the user — not the design document, which is long and mostly
styling.

## Making your own template

That is the other direction and it lives in `imejis-publishing`:
`create_template_from_design` turns a finished design into a workspace
template, and submitting it to the public imejis gallery is an admin decision
you can request but not grant.
