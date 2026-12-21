---
name: imejis-api
description: Entry point for the imejis image-generation platform over MCP — what imejis is, how to connect, the five rules that apply to every call, and which skill to load next. Load this first whenever a request involves imejis or making images from a design or data, including social posts, stories, ads, carousels, thumbnails, OG images, charts, certificates, templates, render URLs and image APIs.
---

# imejis over MCP

imejis turns a reusable **design** into images. You build the design once — a
list of positioned components on a fixed canvas — then generate unlimited
images from it by overriding the fields you marked `dynamic`. The design is the
template; the render call is the data.

Everything below runs through the imejis MCP server as the authenticated user.
Renders spend that user's quota and credits, so they are real actions with a
cost, not free previews.

## Connect

- MCP endpoint: `https://api.imejis.io/api/mcp` (Streamable HTTP)
- Auth: OAuth2 Bearer. Discovery starts at
  `https://api.imejis.io/.well-known/oauth-protected-resource/api/mcp`; the
  registration and token flow is written out at `https://api.imejis.io/auth.md`.
  Public clients self-register with PKCE — no client secret.
- Human docs: `https://www.imejis.io/apis`

If `tools/list` comes back empty or every call 401s, the token is the problem,
not the tool names. Re-run discovery rather than guessing endpoints.

The skills name tools by the server's own names (`create_design`). Your host
may show them with a prefix for the server, such as
`mcp__<server name>__create_design` in Claude Code (the server name is
whatever the user called the connection, for example `Imejis`) or
`Imejis:create_design` elsewhere. They are the same tools; call whichever form your tool list shows.

## Which skill to load

| The request                                                 | Load                      |
| ----------------------------------------------------------- | ------------------------- |
| Build or edit a design, graphic, OG image, card             | `imejis-design-authoring` |
| Start from an existing template, or browse what's available | `imejis-templates`        |
| Render with data, make a permanent image URL, API keys      | `imejis-render-api`       |
| Every platform size, many images at once                    | `imejis-bulk-and-sizes`   |
| A saved carousel: its slides and their values               | `imejis-carousels`        |
| Share it, make it reusable, undo what the public sees       | `imejis-publishing`       |
| Upload a logo or a brand font                               | `imejis-assets`           |
| Plan, credits, quota, usage reporting                       | `imejis-account`          |

Load the one that matches the task. They are short and they assume this file.

### By what you are making

When the request names a kind of image rather than an operation, start with
the use-case skill. Each one decides what to make and hands the mechanics to
the skills above, so load it alongside them, not instead of them.

| The request                                                        | Load                           |
| ------------------------------------------------------------------ | ------------------------------ |
| Anything on-brand, or a brand not settled yet (do this first)      | `imejis-brand-kit`             |
| A feed post, a week of posts, the same post for every platform     | `imejis-social-posts`          |
| A story, WhatsApp Status, Reels/Shorts/TikTok cover, anything 9:16 | `imejis-stories`               |
| A multi-slide carousel, a LinkedIn document post                   | `imejis-carousel-posts`        |
| Ad creatives, A/B copy, ads in several languages                   | `imejis-ads`                   |
| YouTube thumbnail, OG/link preview, blog header, banner, cover     | `imejis-thumbnails-and-covers` |
| Charts, KPI and stat cards, reports, leaderboards, status updates  | `imejis-data-graphics`         |
| One image per person, order or row: certificates, tickets, cards   | `imejis-personalized-images`   |

## Read the guide before authoring

`get_design_guide` returns the authoritative document format: every component
type and its properties, the dynamic-field rules, canvas conventions, variation
overrides, a worked example and the failure modes. The same text is readable as
the `guide://v2` resource if the host can inject it as context instead of
spending a tool call.

Read it before you write your first design document, every session. It is
generated from the component registry, so it is current in a way your training
data is not. `list_component_types` returns the same catalog as structured JSON
with a ready-to-render sample design per type — reach for that when you need to
pick a component you have not used before.

## Five rules that apply to every call

1. **`designId` takes either id.** The Mongo `id` a list returns, or the short
   `renderCode` from a render URL. Both resolve. Never ask the user to convert.

2. **`update_design` replaces the whole document.** It is not a patch. Read with
   `get_design`, modify the object, send all of it back — every component, and
   the `variations` array if the design has one. Dropping `variations` deletes
   every extra size.

3. **Every render costs one quota unit.** `preview_design` costs the same as
   `export_design`; so does each item in a `bulk_export`. Fix several things per
   iteration instead of previewing after every nudge, and check
   `get_all_quota_usage` before anything bulk (renders count against the
   `api-renders` quota). The usage figure can lag behind renders made minutes
   ago, so count your own renders as you go and use `list_render_logs` for
   what was actually billed.

4. **An override addresses a field, not a component.** `{ "headline.text":
"Hi" }` works. `{ "headline": "Hi" }` names the component, names no field,
   and is silently ignored — the image comes back unchanged. The field suffix
   depends on the type (`.text`, `.image`, `.value`, `.data`); the exact keys
   for a given design are in `get_design_render_config`.

5. **Editing is not publishing.** An edit lands on the design immediately, but a
   share link and a template each serve one **pinned** version and keep showing
   the old content until you move them. See `imejis-publishing` before telling
   anyone a change is live.

## Always read `warnings`

The render tools return a `warnings` array and it is the only place several
whole classes of failure are reported: a `fontFamily` that is not installed
(the render silently falls back), an override key that matched no component, a
styled text pattern whose delimiters were lost, components drawn with an
upgrade watermark because they are above the account's plan. The render returns
200 with a perfectly plausible image in all of those cases.

A non-empty `warnings` you did not read is a bug you are about to report as a
success. An empty or absent one is good news only for what it covers. It does
**not** catch a property name the component does not have, a glyph missing
from a font (another script, an emoji), an empty string that renders the
design's sample text, or a data component drawing its text in the default
face. Those you only catch by looking at the image.

Over HTTP the same warnings arrive in the `x-imejis-warnings` response header
(see `imejis-render-api`).

## What you cannot do here

- **Resize at render time.** Dimensions are fixed when the design is created.
  Several sizes means several canvases on one design — see
  `imejis-bulk-and-sizes`.
- **Publish to the public imejis gallery.** That is an admin decision. You can
  ask (`submit_template_for_review`) and withdraw, nothing more.
- **Animate.** Static images and PDF only.
- **Override a field that is not marked `dynamic`.** If it needs to vary per
  render, it has to be marked at authoring time.

## Every tool, by area

<!-- BEGIN GENERATED TOOL INDEX -->

Every tool the imejis MCP server serves (74), by area. This block is generated from the server’s own tool catalog, so it cannot advertise a tool that does not exist. `tools/list` is still the live answer; the skills above say when to reach for which.

- **Reference**: `get_design_guide`, `list_component_types`, `search`, `fetch`
- **Designs and rendering**: `list_designs`, `get_design`, `get_design_render_config`, `get_render_url`, `get_stored_image_url`, `bulk_export`, `create_design`, `update_design`, `create_design_variation`, `delete_design_variation`, `export_design`, `preview_design`, `duplicate_design`, `delete_design`
- **Versions**: `publish_design`, `list_design_versions`, `get_design_version`, `rollback_design`
- **Publishing**: `get_design_publication`, `set_live_version`
- **Share links**: `create_share_link`, `update_share_link`, `delete_share_link`, `list_share_links`
- **Templates**: `create_design_from_template`, `list_templates`, `get_template`, `create_template_from_design`, `update_template`, `sync_template`, `delete_template`
- **Gallery review (owner side)**: `submit_template_for_review`, `list_template_reviews`, `withdraw_template_review`, `unlist_template`
- **Carousels**: `list_carousel_groups`, `get_carousel_group`, `list_carousels`, `get_carousel`, `create_carousel`, `update_carousel`, `delete_carousel`
- **Files**: `list_files`, `upload_file`, `delete_file`
- **Fonts**: `list_fonts`, `list_my_fonts`, `upload_font`, `delete_font`
- **API keys**: `list_api_keys`, `create_api_key`, `deactivate_api_key`, `activate_api_key`, `delete_api_key`
- **Analytics**: `get_api_usage`, `list_render_logs`, `list_stored_exports`, `get_stored_export`, `delete_stored_export`, `get_storage_usage`, `get_render_entitlement`
- **Account state (read-only)**: `list_workspaces`, `get_workspace`, `get_subscription`, `get_plans`, `get_credit_balance`, `list_credit_transactions`, `get_expiring_credits`, `get_quota_usage`, `get_all_quota_usage`

<!-- END GENERATED TOOL INDEX -->
