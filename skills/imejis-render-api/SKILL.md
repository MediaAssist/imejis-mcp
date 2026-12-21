---
name: imejis-render-api
description: Renders an imejis design to an image and turns a design into a permanent, data-driven image URL. Use when asked to "export this", "give me a PNG/PDF", "make this an image API", "render with my data", "a URL I can put in an img tag", "generate an image per customer/row", or anything about imejis API keys. Covers overrides, output formats, delivery modes and key handling.
---

# Rendering, and designs as image APIs

Read `imejis-api` first. This skill is about getting pixels out of a design and
about exposing a design as an endpoint other software can call.

## Pick the tool by what you need back

| You need                                      | Call                                        |
| --------------------------------------------- | ------------------------------------------- |
| An image to look at right now                 | `export_design`                             |
| A smaller image, just to check your work      | `preview_design`                            |
| A permanent link that re-renders on every hit | `get_render_url`                            |
| A stored file at a URL (public or expiring)   | `get_stored_image_url`                      |
| Many images in one call                       | `bulk_export` — see `imejis-bulk-and-sizes` |

`get_render_url` and `get_stored_image_url` sound alike and are not.
`get_render_url` returns a **live endpoint**: every request renders fresh, so
later edits to the design appear and every hit costs a render.
`get_stored_image_url` renders **once** and stores the result, so the URL is
stable bytes that will not change when the design does.

## Overrides: the field rule

Only components marked `dynamic` are overridable, and an override always
addresses a **field** of a component, never the component:

```json
{ "headline.text": "Now hiring", "headline.color": "#ff0000" }
```

`{ "headline": "Now hiring" }` resolves to nothing and is ignored — the render
succeeds and returns the unchanged image. This is the single most common way an
integration silently does nothing.

The suffix depends on the component type: `.text` for text, `.image` for image,
`.value` for qr/rating/progress/metric, `.data` for charts. Styling fields work
the same way (`.color`, `.fontSize`). Do not guess them — call
`get_design_render_config`, which lists the exact flattened keys for that design
along with its render URL and its sizes.

On the HTTP endpoint, the same keys work as dot-path query params on a GET
(`?headline.text=Now%20hiring`) or as a JSON body on a POST, nested or
dot-path. Prefer POST for long copy, many fields, or values that should not land
in server logs.

## Output format and delivery

Formats: `png`, `jpeg`, `webp`, `pdf`. `quality` applies to `jpeg` only; it is a
no-op for the others.
`export_design` returns the inline formats as a viewable image — for a PDF use
`get_render_url` with `format: "pdf"` or `get_stored_image_url`, because a PDF
is not an inline image.

**PDF page size follows the canvas:** one pixel becomes 0.75pt, so a canvas
of 794×1123 is an A4 page (1123×794 landscape). A 300-dpi canvas such as the
guide's `a4-poster` (2480×3508) makes a page about three times A4. For print,
design at 794×1123, or render the large canvas as `png` for a print shop.

The plan caps the longest side a render may have: `get_render_entitlement`
`limits.maxResolution`. A bigger canvas is refused with `resolution_exceeded`
(HTTP 422) before any quota is spent, so check it before designing a print
poster or a 2560px banner, not after.

`get_stored_image_url` takes `delivery`:

- **hosted** — a permanent public URL. What you want for an `<img>` tag, a Slack
  or webhook image block, an email.
- **signed** — a private, time-limited URL (`expiresIn` in minutes). For a
  time-boxed download.

Pick `hosted` only when the image is genuinely public; a signed URL is the
right default for anything containing customer data.

The render URL takes the same thing as a query param — `?delivery=hosted`, or
`?delivery=signed&expiresIn=<minutes>` — so a caller already holding the URL
does not need a tool call to switch between bytes and a link.

## Turning a design into an image API

The whole flow, in order:

1. **`get_design`** and decide which components vary per request.
2. **`update_design`** setting `dynamic: true` on each, with a stable
   snake_case `key`. This is the step that cannot be done later from the render
   side — an unmarked field is not overridable, full stop.
3. **`get_design_render_config`** to confirm the field list came out as
   intended.
4. **`get_render_url`** for the permanent endpoint.
5. Hand over the URL **with the override keys**, and explain the format and
   quality params. A URL without its key list is not a usable API.

`get_render_url` bakes in the shared `mcp-agent` key, which is right for a
quick test and wrong for an integration: revoking it would break everything
that uses it. For a service, `create_api_key` with a name for that service,
and give it the endpoint plus that key (below).

### Calling it over HTTP

The endpoint is the URL `get_render_url` returns without its query string,
`https://render.imejis.io/v1/<renderCode>`. A service sends the key as a
header and the values as a JSON body of dot-path keys:

```
POST https://render.imejis.io/v1/<renderCode>?format=png&delivery=hosted
api-key: <the service's own key>
Content-Type: application/json

{ "title.text": "How to make LinkedIn carousels", "category.text": "Guides" }
```

- Without `delivery` the response is the image bytes; with `delivery=hosted`
  (or `signed`) it is JSON carrying the stored file's `url`.
- **Warnings arrive in the `x-imejis-warnings` response header**
  (URL-encoded), not in the body. A service should log it and treat a
  non-empty value as a failed render; it is the only signal that an override
  key matched nothing.
- **Send arrays whole.** `get_design_render_config` may list per-item keys
  such as `chart.data.3`, but sending one replaces the entire array with that
  single item. Send `"chart.data": [2100, 2900, 3400, 4080]` in a POST body.
- If any tool's usage text shows a bare-key body such as `{"title": "Hi"}`,
  it is wrong: that body is ignored. Dot-path keys only.
- Send every dynamic key on every call. A key left out renders the value saved
  in the design, so a template's sample text ends up on a real image.

## API keys

Keys authenticate the render endpoint (header `api-key`), nothing else. They
cannot read or write designs.

- `create_api_key` with a `name` that says what it is for — the name is how a
  key gets revoked correctly a year later.
- `list_api_keys` to audit, `deactivate_api_key` to switch one off reversibly,
  `activate_api_key` to switch it back, `delete_api_key` to destroy it.

**A render URL embeds a key.** Treat the URL itself as a secret: anyone holding
it can spend the user's render quota. Say so when you hand one over, and prefer
`deactivate_api_key` over `delete_api_key` when a key may have leaked but is
still in use somewhere you cannot see — deactivating is reversible and tells you
whether anything broke.

Provision a separate key per integration. One key for everything means one
revocation takes everything down.

## Before re-rendering, look for the file

A stored export does not disappear when you forget its URL. `list_stored_exports`
is the history of every `hosted` / `signed` render, newest first, filterable by
`designId`, `format`, `delivery` and `status`; `get_stored_export` reads one by
its `exportId`.

Check it before rendering something the user has asked for before. A hosted URL
from last month still works and costs nothing; re-rendering costs quota and
produces a different URL, which breaks whatever embedded the old one.

Two things the rows tell you that the URL alone does not:

- **`linkExpired: true`** on a list row means that row's link is dead. Do not
  hand it over; for a signed export, renew it as below.
- A **`signed`** row in `list_stored_exports` carries no `url`: signed links
  are never stored. Call `get_stored_export` with its `exportId` to get a
  freshly signed `url` (valid until `urlExpiresAt`) while the stored object
  exists. No re-render and no quota. Only when that returns no `url` (the
  object is gone) does the image have to be produced again.

## When a render went wrong, read the log

`list_render_logs` is one row per metered render — success or failure, the
failure message, the design, the key that called, the quota units it billed.
Filter by `designId` or `apiKey`.

This is the only place a past render's outcome survives. `warnings` lives on the
render response and is gone by the next turn; the log is what is left. Reach for
it for "why did that fail", "what is eating my quota", and "is that old key
still being used" — the last one before you delete a key.

## After every render, read `warnings`

A missing font, an override key that matched nothing, a lost text pattern, a
watermarked component above the plan — all of these return a 200 and a plausible
image. `warnings` is where they are reported, and it is the only place.
