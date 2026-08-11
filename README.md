# X & Ivy Set Library

Static website prototype for a searchable X & Ivy public-set track archive.

## Run
Open `index.html` in a modern browser. For the Apple/iTunes preview lookup to work reliably, serve the folder from a local web server, e.g.:

python -m http.server 8000

Then open http://localhost:8000

## Data
- `data.js` contains the catalogue.
- `app.js` renders the search/filter UI and looks up official short previews through Apple's public iTunes Search endpoint.
- `styles.css` contains the visual design.

## Expanding to a complete archive
Add every verified public set to `data.js`, then assign each track an ID. The UI already supports one track appearing in multiple sets; a production version should store a `setIds` array on each song and a `tracks` array on each set.

The current seed data is intentionally source-aware rather than pretending to be exhaustive.
