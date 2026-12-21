---
name: imejis-publishing
description: Makes an imejis design visible to other people and controls which version they see — versions, share links, templates, the pinned-version rule and gallery review. Use when asked to "share this", "give me a link", "make it a template", "publish it", "submit it to the gallery", "roll it back", "undo what customers are seeing", or when someone needs to know whether a change is live.
---

# Publishing: versions, links, templates

Read `imejis-api` first. This is the part of imejis that most often gets
reported as done when it is not, so the model matters more than the tool list.

## Three separate things

1. **The design** — what `update_design` writes. Every edit lands immediately
   and appends a numbered version snapshot.
2. **A share link** — a public page anyone with the URL can open. No key, no
   account.
3. **A template** — a reusable starting point for the workspace, which
   `create_design_from_template` builds on.

They are independent on purpose. Creating a share link does not make a template.
Editing the design does not update either one.

## The rule that catches everyone

**A share link and a template each serve one pinned version.** Edit the design
and the public keeps seeing the old content until you move the pin.

So an edit is not live, and the honest answer to "is it updated?" comes from a
tool call, not from the fact that `update_design` returned 200:

- **`get_design_publication`** answers it in one call: is there a share link, is
  it a template, is it in the gallery, and how many versions behind each one is.
  Call it before you report a change as published, and before syncing.
- **`update_share_link` with `syncToLatestVersion: true`** moves the link to the
  newest version.
- **`sync_template`** does the same for the template.

## Versions

- `list_design_versions` — the history, numbered.
- `get_design_version` — read one back in full.
- `publish_design` — a labelled checkpoint. Also how you promote a draft a human
  left open in the editor.
- Pass `label` to `update_design` on every edit. "Swap headline to Q4 copy" is
  what makes a history usable; an unlabelled list of numbers is not.

## Two different rollbacks, and they are not interchangeable

This distinction is worth getting right the first time, because one of them is
visible to customers in seconds and the other is not visible at all.

**`set_live_version`** — repoints a share link or your template at an earlier
version. `facet: "link"` for the share page, `facet: "template"` for the
template. The design, its draft and its history are untouched; renders of the
design itself do not change. **This is the public rollback.** Use it when
something wrong is in front of people: repoint first, fix the design properly
afterwards.

A template that is live in the public gallery cannot be repointed this way — the
gallery serves an admin-approved version, and the call is refused and tells you
to submit a sync for review instead.

**`rollback_design`** — restores an old version into the **draft**. It changes
no rendered output and nothing the public sees until you publish. Use it when
the design itself went wrong and you want the old document back to work from.

If the user says "undo it, customers are seeing it", they mean
`set_live_version`. If they say "go back to how it was so I can carry on", they
mean `rollback_design`. When it is ambiguous, ask — picking wrong either leaves
a bad image live or silently does nothing.

## Share links

- `create_share_link` with a `name` — returns the public id and a ready URL.
- `list_share_links` to audit what is public. Worth doing before a brand change.
- `update_share_link` to rename or to sync the pinned version.
- `delete_share_link` takes it down. The URL then stays dead; a new link gets a
  new id, so anything that embedded the old one will not recover. Say that
  before deleting.

## Templates

- `create_template_from_design` — `scope: "workspace"` makes it available to the
  workspace, `"private"` keeps it to the owner. Takes `tags` and proposed `seo`.
  This does **not** make it public.
- `update_template` — name, scope, tags, seo.
- `sync_template` — move the pinned version to the latest.
- `delete_template` — removes the template. Designs already made from it are
  unaffected.

## The public gallery is not yours to grant

Listing a template in the public imejis gallery is an admin decision taken in
the imejis dashboard. You can:

- `submit_template_for_review` — asks for it, pinning the version the reviewer
  judges.
- `list_template_reviews` — follow the request (`designId`, `type`, `status`
  filters).
- `withdraw_template_review` — cancel one while it is still pending, by
  `requestId`.
- `unlist_template` — take the user's own existing listing back down. No review
  needed.

There is no approve and no reject here. Do not tell a user their template is
public because you submitted it — it is _requested_. Report the status
`list_template_reviews` actually returns.

## Before you say "it's published"

1. `get_design_publication` — what exists and how far behind it is.
2. Sync or repoint whatever needs it.
3. For a share link, state the URL. For the gallery, state the review status.
