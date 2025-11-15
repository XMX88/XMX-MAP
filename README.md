
# XMX MAP — MapLibre + OSM Prototype

XMX MAP is a lightweight static web prototype that mimics core features of a typical mapping app using open-source services.

Core tech:
- Map rendering: MapLibre GL JS with OpenStreetMap raster tiles
- Geocoding: Nominatim (OpenStreetMap)
- Routing: OSRM public demo server

Files in this folder:
- `index.html` — app shell and UI (header, sidebar controls, map)
- `style.css` — app styles and responsive layout
- `app.js` — map logic: search, markers, routing and UI interactions

Controls and UI:
- Header shows branding: "XMX MAP" and a menu toggle (☰) to show/hide the sidebar.
- Sidebar contains search, quick action buttons (Set Start / Set End / Route / Clear), and search results.
- Click on the map to set start and end markers quickly.

How to run locally (PowerShell example):

```powershell
cd "C:\Users\addis\Desktop\XMX Map"; python -m http.server 8000
```

Then open http://localhost:8000 in your browser.

Notes and limitations:
- Public demo endpoints (Nominatim and OSRM) are rate-limited and may not be suitable for production. Consider self-hosting or using commercial providers for reliability.
- This prototype does not include Street View, live traffic, or proprietary satellite imagery.

If you'd like, I can now:
- Add a lightweight logo asset and favicon for XMX MAP
- Implement POI editing with local persistence (IndexedDB)
- Add satellite imagery toggle (requires provider key)
- Create a small test and a lightweight build script

