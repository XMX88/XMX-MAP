// Minimal MapLibre + OSM + Nominatim + OSRM prototype

const map = new maplibregl.Map({
  container: 'map',
  style: {
    version: 8,
    sources: {
      'raster-tiles': {
        type: 'raster',
        tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
        tileSize: 256,
        attribution: '© OpenStreetMap contributors'
      }
    },
    layers: [{
      id: 'osm-tiles',
      type: 'raster',
      source: 'raster-tiles'
    }]
  },
  center: [0,0],
  zoom: 2
});

let start = null;
let end = null;
let startMarker = null;
let endMarker = null;
let routeLayerId = 'route-line';

map.addControl(new maplibregl.NavigationControl(), 'top-right');

const $search = document.getElementById('search');
const $searchBtn = document.getElementById('searchBtn');
const $results = document.getElementById('results');
const $clearBtn = document.getElementById('clearBtn');
const $setStart = document.getElementById('setStart');
const $setEnd = document.getElementById('setEnd');
const $buildRoute = document.getElementById('buildRoute');
const $controls = document.getElementById('controls');
const $legendToggle = document.getElementById('legendToggle');

function clearResults(){ $results.innerHTML = ''; }

async function geocode(q){
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, {headers:{'Accept':'application/json','User-Agent':'map-prototype'}});
  if(!res.ok) throw new Error('Geocode failed');
  return res.json();
}

$searchBtn.addEventListener('click', async ()=>{
  clearResults();
  const q = $search.value.trim();
  if(!q) return;
  try{
    const items = await geocode(q);
    if(items.length===0){ $results.textContent = 'No results'; return; }
    items.slice(0,10).forEach(it=>{
      const div = document.createElement('div');
      div.className = 'resultItem';
      div.textContent = it.display_name;
      div.tabIndex = 0;
      div.addEventListener('click', ()=>{
        map.flyTo({center:[parseFloat(it.lon),parseFloat(it.lat)],zoom:14});
        new maplibregl.Marker().setLngLat([parseFloat(it.lon),parseFloat(it.lat)]).addTo(map);
      });
      div.addEventListener('keydown', (e)=>{ if(e.key==='Enter') div.click(); });
      $results.appendChild(div);
    });
  }catch(e){ $results.textContent = 'Search error'; console.error(e); }
});

$clearBtn.addEventListener('click', ()=>{ $search.value=''; clearResults(); });

map.on('click', (e)=>{
  // click to set markers quickly
  const lngLat = e.lngLat;
  if(start === null){
    start = [lngLat.lng, lngLat.lat];
    if(startMarker) startMarker.remove();
    startMarker = new maplibregl.Marker({color:'green'}).setLngLat(start).addTo(map);
    return;
  }
  if(end === null){
    end = [lngLat.lng, lngLat.lat];
    if(endMarker) endMarker.remove();
    endMarker = new maplibregl.Marker({color:'red'}).setLngLat(end).addTo(map);
    return;
  }
});

$setStart.addEventListener('click', ()=>{
  map.getCenter();
  const c = map.getCenter();
  start = [c.lng, c.lat];
  if(startMarker) startMarker.remove();
  startMarker = new maplibregl.Marker({color:'green'}).setLngLat(start).addTo(map);
});

$setEnd.addEventListener('click', ()=>{
  const c = map.getCenter();
  end = [c.lng, c.lat];
  if(endMarker) endMarker.remove();
  endMarker = new maplibregl.Marker({color:'red'}).setLngLat(end).addTo(map);
});

// Sidebar toggle
$legendToggle.addEventListener('click', ()=>{
  const isCollapsed = $controls.classList.toggle('collapsed');
  // accessibility attributes
  $legendToggle.setAttribute('aria-expanded', (!isCollapsed).toString());
  $controls.setAttribute('aria-hidden', isCollapsed.toString());
});

// UX: search on Enter
$search.addEventListener('keydown', (e)=>{ if(e.key==='Enter') $searchBtn.click(); });

async function buildRoute(){
  if(!start || !end) { alert('Set start and end first'); return; }
  // Use demo OSRM public server (may rate-limit)
  const coords = `${start[0]},${start[1]};${end[0]},${end[1]}`;
  const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`;
  try{
    const res = await fetch(url);
    const data = await res.json();
    if(!data.routes || !data.routes.length) { alert('No route'); return; }
    const geom = data.routes[0].geometry;
    // remove existing route
    if(map.getLayer(routeLayerId)) { map.removeLayer(routeLayerId); }
    if(map.getSource(routeLayerId)) { map.removeSource(routeLayerId); }
    map.addSource(routeLayerId, {type:'geojson', data: {type:'Feature', geometry: geom}});
    map.addLayer({id: routeLayerId, type:'line', source: routeLayerId, paint:{'line-color':'#0077ff','line-width':6}});
    // fit to route
    const coordsArr = geom.coordinates;
    const lats = coordsArr.map(c=>c[1]);
    const lngs = coordsArr.map(c=>c[0]);
    const bbox = [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]];
    map.fitBounds(bbox, {padding:40});
  }catch(e){ console.error(e); alert('Routing error'); }
}

$buildRoute.addEventListener('click', buildRoute);

// Expose for console debugging
window._map = map;
