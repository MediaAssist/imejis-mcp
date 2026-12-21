---
name: imejis-account
description: Checks an imejis account's plan, credits, render quota and usage. Use when asked "how much quota do I have left", "can I render 500 images", "what plan am I on", "what did we spend", for a usage report, or before any batch or unattended run. Read-only — these tools cannot change a plan or buy credits.
---

# Plan, quota and usage

Read `imejis-api` first. Everything here is **read-only**. There is no tool that
upgrades a plan, buys credits or changes billing; if the user needs that, point
them at the imejis dashboard and say so plainly rather than looking for a tool
that does it.

## Workspace id comes first

Most of these tools are scoped to a workspace. `workspaceId` is optional: omit
it and they read the workspace every other tool acts on. When the user is in
several workspaces, **call `list_workspaces` first** and pass the `_id` it
returns; `get_workspace` reads one back. Guessing an id is how you report
another workspace's quota at the user.

## The tools

Plan and subscription

- `get_subscription` — the account's current plan.
- `get_plans` — what plans exist, for answering "what would I need to upgrade
  to".

Credits

- `get_credit_balance` — what is available now.
- `list_credit_transactions` — where it went.
- `get_expiring_credits` — credits about to lapse. Worth checking before telling
  someone they have plenty.

Quota

- `get_quota_usage` — one bucket's usage against its limit. It needs a
  `quotaSlug`: `api-renders` (API, app, integration and MCP renders) or
  `public-renders` (anonymous hits on public image URLs).
- `get_all_quota_usage` — every bucket at once. Use this when you do not already
  know which bucket a render counts against.

Render usage

- `get_api_usage` — render volume over a window: `start`, `end`, `groupBy`. This
  is the reporting tool, and it is the one to use for "what did we render last
  month", not the quota tools, which only describe the present.
- `get_render_entitlement` — the allowance as the imejis API itself computes it:
  plan id, the billing period, when the quota resets, **`tier`** (see below)
  and `limits`: `maxResolution` (longest side a render may have),
  `concurrentRenders` and `rateLimitRps`, which matter for big batches.
- `get_storage_usage` — what the workspace stores against the plan's storage
  limit. `plan.usedBytes` counts uploaded images (`fileBytes`), custom fonts
  (`fontBytes`) and stored exports behind hosted or signed URLs
  (`exportBytes`); `plan.limitBytes` is the cap (null = none). Past it,
  uploads and stored renders are refused with `storage_limit_reached` (HTTP
  403); `delivery=stream` renders store nothing and still work. Free space
  with `delete_stored_export`, `delete_file` or `delete_font`, after the user
  agrees. `list_stored_exports` (`imejis-render-api`) is the per-file view.

For what each past render actually did, `list_render_logs` in
`imejis-render-api` is the forensic view.

## `tier` decides which components render clean

`get_render_entitlement` is the only tool that returns the account's **component
tier**, and it is worth checking before authoring with an advanced component
type.

A design may contain any component type regardless of plan. But at render time a
component above the account's tier is drawn with an "upgrade to unlock"
watermark over it — the rest of the image renders normally, the render still
costs a quota unit, and nothing fails. The render reports the watermarked
components in its `warnings`.

So before reaching for a chart, map or table type on an account you have not
checked: read `tier`, and either stay inside it or tell the user which plan the
design will need. Discovering this from a watermark on the finished image costs
a render and the user's trust in the output.

## Check before you spend, not after

Every render costs one quota unit — a preview, an export, each item of a
`bulk_export`. So before anything at volume:

1. `list_workspaces` → the workspace id.
2. `get_quota_usage` or `get_all_quota_usage` → what is left.
3. `get_credit_balance`, and `get_expiring_credits` if the number is close.

Then compare with what the task actually needs. A four-size set across 50
products is 200 renders, not 50.

**If it does not fit, say so with the numbers before starting.** Stopping
halfway through a batch is worse than not starting: the user gets a partial set
and no way to tell which items are missing.

## Exceeding quota

What happens past the limit depends on the plan. On a plan that allows overage
(the paid plans' API renders), the render still succeeds and is billed as
overage, so a big batch can cost real money; say so before starting. On a
bucket that hard-caps (the Free plan, public-link renders), a render past the
limit comes back as a quota error rather than an image. Do not
retry it in a loop — the limit does not clear on retry, and a retry loop burns
the user's rate limit for nothing. Report the shortfall, with the figure from
`get_all_quota_usage`, and let the user decide.

## Reporting usage honestly

When asked what something cost, give the numbers these tools return and name the
window. Do not estimate render counts from the number of images you produced —
failed renders, watermarked renders and previews all count, so your own tally
will be low.
