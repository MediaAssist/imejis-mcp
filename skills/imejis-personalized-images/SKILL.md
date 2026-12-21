---
name: imejis-personalized-images
description: Makes one imejis image per person, order or row — certificates, event tickets and badges, invitations, personalised email and welcome images, product cards, price tags and coupons with QR codes or barcodes, from a list, a spreadsheet or another app. Use when asked for "a certificate for each attendee", "personalised images", "a ticket per order", "name badges", "a card per product" or "an image for every row".
---

# Personalised images at volume

Read `imejis-api` and `imejis-brand-kit` first. Batch mechanics are in
`imejis-bulk-and-sizes`; render URLs and API keys in `imejis-render-api`.
This skill is how to go from a list of records to a correct image for each.

## Workflow

```
Personalised batch:
- [ ] 1. Build or reuse ONE design; every per-record part dynamic
- [ ] 2. Write the column → override-key mapping; show it to the user
- [ ] 3. Check the data: longest values, empty cells, scripts, image links
- [ ] 4. Count renders; check get_all_quota_usage; say the number
- [ ] 5. Render the record with the longest values; look; scan any code
- [ ] 6. bulk_export in batches of 25; read every result
- [ ] 7. Re-send only failed items; hand back URLs keyed by record
```

## One design, many records

Every record is the same design with different overrides. Name each dynamic
part for the column it comes from:

| Kind                    | Typical keys                                     | Components           |
| ----------------------- | ------------------------------------------------ | -------------------- |
| Certificate             | `name`, `course`, `date`, `signature`, `cert_id` | text, image, qr      |
| Ticket or badge         | `name`, `role`, `event`, `seat`, `ticket_qr`     | text, qr or barcode  |
| Invitation              | `guest`, `date`, `venue`, `rsvp_qr`              | text, qr             |
| Email or welcome image  | `first_name`, `avatar`, `plan`                   | text, image          |
| Product card, price tag | `product`, `price`, `old_price`, `photo`, `sku`  | text, image, barcode |
| Coupon                  | `code`, `discount`, `expires`, `code_qr`         | text, qr             |

A QR code or barcode takes its content per record through `<key>.value`.
Decode one before the batch, because a code that does not scan is worse than
none: run a QR decoder over a downloaded PNG render if you can run code (for
a PDF, rasterise it first), otherwise ask the user to scan the preview with a
phone.

## Map the columns, then check the data

Show the mapping before rendering, for example:

| Column     | Override key    |
| ---------- | --------------- |
| Full name  | `name.text`     |
| Course     | `course.text`   |
| Issued on  | `date.text`     |
| Verify URL | `cert_qr.value` |

Then check the data, not only the design:

- **Longest value per text column**: preview with it. A 38-character name must
  fit the certificate, so `autoResize` on every name and title.
- **Empty cells**: an empty string does not blank the field, it renders the
  design's sample text ("Attendee Name") without a warning. Per column, decide
  a real default or skip the record and report it. Ask when it is not
  obvious.
- **Scripts**: accents, non-Latin scripts and right-to-left names. Font
  coverage is not listed anywhere, and a missing script falls back silently,
  so preview one record per script and look. For a script the brand font
  lacks, pick a family that covers it (Noto Sans Arabic, Noto Sans JP…) and
  add a small hidden layer set in that family: a font only loads when a layer
  of the design uses it. Then override per record, for example
  `name.fontFamily` and `name.textDirection: "rtl"`.
- **Image URLs per record** (avatars, product photos) must be reachable; a
  dead link leaves a gap without failing the render.

## Run it

`bulk_export`, 25 items per call, one item per record. Put the record's id in
`filename`; it comes back on the result row and keeps the URLs matched to the
right people:

```json
{
  "format": "pdf",
  "delivery": "signed",
  "expiresIn": 10080,
  "items": [
    {
      "designId": "<Certificate>",
      "filename": "row-001",
      "overrides": {
        "name.text": "Ana Souza",
        "course.text": "Data Basics",
        "date.text": "21 Dec 2026",
        "cert_qr.value": "https://example.com/verify/001"
      }
    },
    {
      "designId": "<Certificate>",
      "filename": "row-002",
      "overrides": {
        "name.text": "Rahul Mehta",
        "course.text": "Data Basics",
        "date.text": "21 Dec 2026",
        "cert_qr.value": "https://example.com/verify/002"
      }
    }
  ]
}
```

Use `pdf` for print (certificates, badges, price tags) and `png` for screens.
A PDF page is the canvas at 0.75pt per pixel, so an A4 certificate is a
794×1123 canvas (1123×794 landscape); a 300-dpi canvas makes a page about
three times too big (`imejis-render-api`). Keep 40px or more inside the edge
for printers that cannot print to it.

Use `delivery: "signed"` when the images carry personal data and are sent
privately; `hosted` (public) only when the user will publish them.

Read every row's `success` and `warnings`. Report counts with reasons, such as
"412 of 415 made; rows 17, 88 and 301 failed: image URL not reachable", and
re-send only those rows.

## When records arrive one at a time

For a new order, sign-up or course completion, do not batch: hand the user a
render URL with an API key made for that integration (`imejis-render-api`)
and the keys their automation must fill. Each event makes its own image. Use
`delivery=hosted` when the image is emailed or stored, so the link outlives
the request.

## Hand back

The URLs keyed by record id (or the user's CSV with a URL column added), the
failures with reasons, and the design name so the next run reuses it.
