# GCT Racing Website

## Run locally

Open `index.html` directly, or serve the folder:

```powershell
cd "C:\Users\BARANIDHARAN\OneDrive\Documents\SAE GCT- SUPRA"
py -m http.server 8000
```

Then visit `http://localhost:8000`.

## Configure proposal and event date

Editable settings are in `script.js`:

```js
proposalUrl: "#",
eventDate: null,
```

Set `proposalUrl` to a PDF path such as `assets/GCT-Racing-Proposal.pdf` and place the PDF in that folder. Set `eventDate` only when a verified date is available, using an ISO value such as `2026-10-15T09:00:00+05:30`.

## Replace placeholder media

The current hero and editorial photographs are external generic motorsport placeholders. Replace the `url(...)` values in `styles.css` with approved team photography or CAD renders. Use an `assets/` folder and paths such as `url("assets/hero-racing-car.jpg")`.

Approved imagery should replace:

- `.hero-media`
- `.supra-image`
- `.team-image`
- `.cad-placeholder`
- `.benefit-image`
- `.reach-visual`

Keep the CAD placeholder visible until an approved render is supplied. Sponsor logos and a sponsor strip should only be added when confirmed sponsor assets are available.

## Social links

Instagram handles are linked from the supplied proposal. Update confirmed URLs in `CONFIG.instagramUrls` in `script.js` if needed.
