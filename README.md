# imejis MCP server

[![smithery badge](https://smithery.ai/badge/support-ftxl/imejis-mcp)](https://smithery.ai/servers/support-ftxl/imejis-mcp)

Give your AI agent a design studio. The imejis MCP server lets Claude, ChatGPT,
Cursor, or any MCP client design and render **real, on-brand images** for you.

Your agent designs a template once, then renders it in bulk with the same layout
every time, only the data changing. Unlike a plain image model, the output is
deterministic and pixel-perfect, so your brand never drifts.

- **Endpoint:** `https://api.imejis.io/api/mcp`
- **Transport:** Streamable HTTP
- **Auth:** OAuth 2.0 (RFC 8707 audience binding, RFC 9728 protected-resource metadata)
- **Hosted:** yes, nothing to install
- **Landing page & quick tour:** https://www.imejis.io/agents
- **Server card:** https://www.imejis.io/.well-known/mcp/server-card.json

> This is a hosted MCP server. This repository holds its public metadata
> (`server.json`), its connection docs, and the **imejis plugin for Claude
> Code**: the MCP plus 17 skills that teach your agent how to make good images
> with it. The server runs at `api.imejis.io`.

## Install the Claude Code plugin

The plugin brings the imejis MCP and all the skills in one step:

```
/plugin marketplace add MediaAssist/imejis-mcp
/plugin install imejis@imejis
```

Then open `/mcp`, pick **imejis** and sign in once. Ask for what you want to
make, for example *"Make a week of Instagram posts for my bakery"*, and Claude
loads the right skill by itself.

**Other agents** (Cursor, Codex, Gemini CLI and any skills-aware agent):

```bash
npx skills add MediaAssist/imejis-mcp
```

Then connect the MCP with your agent's own steps, under [Connect](#connect).

**By hand:**

```bash
git clone https://github.com/MediaAssist/imejis-mcp.git
cp -r imejis-mcp/skills/* ~/.claude/skills/
claude mcp add --transport http imejis https://api.imejis.io/api/mcp
```

## Skills

Each skill is one `SKILL.md`. Claude reads only the short description of each
until a request needs it, so having all of them installed costs little.

**What you are making**

| Skill | Use it for |
| --- | --- |
| `imejis-brand-kit` | Capture a brand's logo, colours, fonts and voice once, from its website or files, so every image after it stays on brand |
| `imejis-social-posts` | Single posts for Instagram, Facebook, LinkedIn, X, Threads and Pinterest, one at a time or a week's worth, with captions |
| `imejis-stories` | 9:16 Stories, WhatsApp Status, Reels, Shorts and TikTok covers, inside each platform's safe zones |
| `imejis-carousel-posts` | Multi-slide carousels for Instagram and LinkedIn, as ordered PNGs or one PDF |
| `imejis-ads` | Ad creatives for Meta, TikTok, LinkedIn, Pinterest and display banners, in every placement size, with copy variants and a test plan |
| `imejis-thumbnails-and-covers` | YouTube thumbnails, OG and link previews, blog headers, podcast and newsletter covers, email headers and profile banners |
| `imejis-data-graphics` | KPI cards, charts, leaderboards and report images from real numbers, including images that refresh from live data |
| `imejis-personalized-images` | One image per person or row: certificates, tickets, badges, invitations, coupons with QR codes |

**How imejis works**

| Skill | Use it for |
| --- | --- |
| `imejis-api` | The entry point: how to connect, the rules for every call, and which skill fits |
| `imejis-design-authoring` | Build or edit a design layer by layer and check it visually |
| `imejis-templates` | Start from a ready-made template |
| `imejis-render-api` | Render with data: one-off exports, permanent render URLs, stored images, HTTP calls |
| `imejis-bulk-and-sizes` | Many renders at once, and one design in many sizes |
| `imejis-carousels` | The saved multi-slide sets in the imejis app |
| `imejis-publishing` | Versions, share links, templates and rollbacks |
| `imejis-assets` | Upload logos, photos and fonts |
| `imejis-account` | Plan, credits, quota and usage |

The skills are written in the imejis codebase and served at
`https://api.imejis.io/.well-known/agent-skills/`, so agents can also fetch
them straight from there. `skills/` here is a copy: don't edit it by hand. A
weekly workflow runs `node scripts/sync-skills.mjs` and opens a pull request
when the served skills change.

## Connect

Add the endpoint as a remote MCP server and authorize once over OAuth.

- **Claude Code:** install the plugin above, or run
  `claude mcp add --transport http imejis https://api.imejis.io/api/mcp`
  and sign in from `/mcp`.
- **Claude:** Settings → Connectors → Add custom connector → paste
  `https://api.imejis.io/api/mcp` → approve the sign-in.
  [Full guide](https://www.imejis.io/blogs/tutorials/generate-images-claude-mcp)
- **ChatGPT:** Settings → Connectors → add an MCP server → enter the URL → sign in.
  [Full guide](https://www.imejis.io/blogs/tutorials/generate-images-from-chatgpt-mcp)
- **Cursor:** Settings → MCP → Add new server → paste the URL → approve.
  [Full guide](https://www.imejis.io/blogs/tutorials/generate-images-in-cursor-mcp)

## What your agent can do

Once connected, the agent discovers the full catalog, designs, and renders:

- **Discover:** `get_design_guide`, `list_component_types` (all 27 component
  types: text, images, shapes, QR codes, barcodes, and 19 chart and data
  components such as charts, tables, KPI tiles and maps), generated from the
  same registry the renderer validates against, so it never drifts. Find your
  work with `list_designs`, `get_design`, `list_templates`, `get_template`,
  `search` and `fetch`; `get_design_render_config` lists a design's
  overridable fields.
- **Design:** `create_design`, `create_design_from_template`, `update_design`,
  `duplicate_design`, `preview_design`, plus `create_design_variation` to add
  another size (it reflows the master's layout onto the new canvas) and
  `delete_design_variation` / `delete_design` to remove one.
- **Render:** `export_design` (one image), `get_render_url` (a permanent URL
  that re-renders per request with field overrides), `get_stored_image_url`
  (stores the render, returns a hosted or expiring URL) and `bulk_export` (up
  to 25 renders in one call — several sizes, several data variants, several
  designs, or the ordered slides of a carousel).
- **Publish:** every edit publishes a numbered version you can name, list,
  read back and roll back (`publish_design`, `list_design_versions`,
  `get_design_version`, `rollback_design`). `create_share_link` gives the
  design a public page anyone with the URL can open, and
  `create_template_from_design` makes it reusable across the workspace. Both
  serve a pinned version, so `update_share_link` / `sync_template` /
  `set_live_version` control exactly what the public sees, and
  `get_design_publication` reports all of it in one read.
- **Gallery:** ask an admin to list a template publicly with
  `submit_template_for_review`, follow it with `list_template_reviews`, and
  cancel it with `withdraw_template_review`.
  Approving is an admin action in the imejis dashboard — there is no tool for
  it, so an agent can ask but never publish to the gallery itself.
- **Carousels:** browse the ready-made multi-slide sets
  (`list_carousel_groups`, `get_carousel_group`), clone one with
  `create_carousel`, and manage it with `list_carousels`, `get_carousel`,
  `update_carousel` and `delete_carousel`.
- **Reporting:** `list_render_logs` shows what each past render did, including
  failures; `list_stored_exports` / `get_stored_export` find a URL you already
  rendered instead of paying for it twice; `get_storage_usage` and
  `get_render_entitlement` report what is stored and what the plan allows.
- **Assets:** `upload_file` / `list_files` / `delete_file` for images,
  `upload_font` / `list_my_fonts` / `delete_font` for custom fonts, and
  `list_fonts` for the built-in families. Templates, share links, stored
  exports and API keys have their own list and delete tools.
- **Account:** plan, credits, quota and API usage (`get_subscription`,
  `get_credit_balance`, `get_all_quota_usage`, `get_api_usage` and more), plus
  `list_workspaces` / `get_workspace`.

Anywhere a tool takes a `designId`, both ids work: the `id` a list returns or
the short `renderCode` from a render URL.

It also ships ready-made **prompts**: `create_social_post`, `make_og_image`,
`edit_design`, `turn_design_into_api` and `export_design_image`.

## Try these

- "Create a 1200×630 OG image for a post titled 'How MCP works' and export the PNG."
- "Make a QR code that links to imejis.io/agents and give me a PNG link."
- "Build a bar chart from this data, then render one image per row of my CSV with the same layout."

## Prefer code?

The same renderer has a REST API with tested examples in cURL, Node.js, Python,
Ruby, Go, PHP, Java, and C#: https://www.imejis.io/apis

## Pricing

There is a permanent free plan with a monthly render allowance, no credit
card. Agent renders count against your plan the same as a direct API call.
Current prices and allowances: https://www.imejis.io/pricing.

## Links

- Website: https://www.imejis.io
- AI Agents: https://www.imejis.io/agents
- API docs: https://www.imejis.io/apis
- Components: https://www.imejis.io/components
- Privacy: https://www.imejis.io/privacy-policy
