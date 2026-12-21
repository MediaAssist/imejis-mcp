---
name: imejis-data-graphics
description: Turns numbers into images with imejis — KPI and stat cards, weekly or monthly report images, leaderboards, charts for social posts, status and progress updates, scorecards, maps and roadmaps, including images that refresh from live data. Use when asked to "make a chart image", "share our stats", "a monthly report graphic", "a leaderboard image", "a status update card", "a dashboard image for Slack" or "post our numbers".
---

# Data graphics and status cards

Read `imejis-api` and `imejis-brand-kit` first. imejis draws its data
components (metrics, charts, tables, maps and more) on the server, inside the
image, so a number becomes a clean graphic without a spreadsheet screenshot.
Build and check with `imejis-design-authoring`; refresh with
`imejis-render-api`.

## Workflow

```
Data graphic:
- [ ] 1. Read the brand kit; check the account's tier
- [ ] 2. Write the finding as one sentence; it becomes the headline
- [ ] 3. Pick the component from the question (table below)
- [ ] 4. Start from list_component_types' sampleDesign for that type
- [ ] 5. Fill it with the real data; preview; read warnings; fix
- [ ] 6. Render, or hand over a render URL for data that changes
```

## Check the tier first

Components belong to plan tiers, 0 (free) to 3 (unlimited), and one above the
account's tier renders with an upgrade watermark (the render still succeeds
and still costs a unit). `get_render_entitlement` gives the account's `tier`
as that number; the table below gives each component's, and
`list_component_types` confirms it. Pick within the account's tier, or tell
the user which plan the graphic needs before building.

## Pick the component by the question

| The reader's question           | Component                                     | Tier |
| ------------------------------- | --------------------------------------------- | ---- |
| How much right now? Up or down? | big `text` number, or `metric` with sparkline | 0    |
| How did it move over time?      | `chart`, line, area or bars                   | 2    |
| Which is biggest? Who is ahead? | `chart` horizontal bars, or `table`           | 2, 1 |
| What share of the whole?        | `waffle` (more legible than `pie` when small) | 2    |
| How far to the goal?            | `progress`, or `bullet` for several rows      | 1, 3 |
| Where?                          | `map`                                         | 3    |
| Where did people drop off?      | `funnel`                                      | 2    |
| When does each part happen?     | `gantt`                                       | 3    |
| How does each one score?        | `rating`, or `radar` across dimensions        | 1, 2 |

`list_component_types` with `type` returns the full property spec, a
`sampleDesign` and `sampleOverrides` per type. Start from the sample: guessed
property names are ignored without an error.

**Typography.** `metric`, `chart` and the other chart types draw their own
text in the renderer's default face; they take no font family, and chart axis
and value labels are small (about 11–13px). So: put the headline number in a
`text` layer in the brand font, use the chart for the shape (bars or a line)
with axes off, and put readable labels and values in a `table` or text layers
lined up under it. The `metric` below is right for a dashboard tile; for a
social image, prefer a big text number.

A KPI tile, as the `metric` spec defines it:

```json
{
  "id": "signups",
  "key": "signups",
  "type": "metric",
  "dynamic": true,
  "position": { "x": 80, "y": 360 },
  "size": { "width": 920, "height": 320 },
  "properties": {
    "name": "Sign-ups",
    "value": 4210,
    "label": "Sign-ups in March",
    "format": "compact",
    "delta": 32,
    "showDelta": true,
    "deltaFormat": "percent",
    "align": "left",
    "valueSize": 180,
    "valueColor": "#0F172A"
  }
}
```

## Make it read in two seconds

- **The finding is the headline**: "Sign-ups up 32% in March", not "March
  metrics".
- **One chart per image.** A second chart is a second slide
  (`imejis-carousel-posts`).
- **Label the data so it reads on a phone**: a table or text row under the
  bars, not the chart's own small labels; drop the legend for a single
  series.
- **Grey for context, `accent` for the point**: the one bar or line the
  headline is about.
- **Say where and when**: a small `source` line with the date range. Real data
  only; an estimate says "est.".

## Status and progress updates

A project or team status card is a `table` with a state per row, a `progress`
for the overall number and a `date` text layer. Make it one design with
`table.rows`, `progress.value` and `date.text` dynamic; each week is a render with new data, not a new
design. Keep the row order the same every week so readers can compare.

## Images that refresh themselves

For numbers that change on a schedule (a daily Slack post, a weekly report, a
live dashboard image), mark every data field `dynamic` and hand over a render
URL (`imejis-render-api`). The caller's scheduler fills `<key>.value`,
`<key>.delta`, `<key>.data`, `<key>.labels`, `<key>.colors` (a per-bar colour
array, or the highlight stays on last week's bar), `<key>.headers` and
`<key>.rows` on each run. Arrays of the same chart must have the same
length.

Arrays (`data`, `labels`, `colors`, `rows`, `series`) go whole in a **POST**
JSON body to the render URL, with the key in the `api-key` header. Never send
an indexed key such as `chart.data.3`, even though the render config lists
them: it replaces the whole array with that one item. Over HTTP, warnings come
back in the `x-imejis-warnings` header; the script should check it. Test with a real day's data, an empty week and a very
large number before handing it over.

## Hand back

The image URL and the finding in one sentence. For a recurring graphic: the
design id, the data keys with an example POST body, and which quota the
renders count against (`api-renders`).
