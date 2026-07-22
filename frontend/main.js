// Mapa base: OSM raster (gratuito, sin API key).
const map = new maplibregl.Map({
  container: "map",
  style: {
    version: 8,
    sources: {
      osm: {
        type: "raster",
        tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
        tileSize: 256,
        attribution: "© OpenStreetMap contributors",
      },
    },
    layers: [{ id: "osm", type: "raster", source: "osm" }],
  },
  center: window.GEOPORTAL_CONFIG.center,
  zoom: window.GEOPORTAL_CONFIG.zoom,
});

map.addControl(new maplibregl.NavigationControl(), "top-right");

map.on("load", () => {
  const geoserverUrl = window.GEOPORTAL_CONFIG.geoserverUrl;
  const layer = window.GEOPORTAL_CONFIG.boundaryLayer;

  // Capa WMS de ejemplo, servida por GeoServer. Creá el workspace/capa
  // "lopez:comuna_limite" (o el nombre que definas en config.js) subiendo
  // el límite de la comuna como shapefile/GeoJSON desde la interfaz web
  // de GeoServer (Layers > Add a new layer).
  map.addSource("comuna-wms", {
    type: "raster",
    tiles: [
      `${geoserverUrl}/wms?service=WMS&version=1.1.0&request=GetMap` +
        `&layers=${layer}&bbox={bbox-epsg-3857}&width=256&height=256` +
        `&srs=EPSG:3857&format=image/png&transparent=true`,
    ],
    tileSize: 256,
  });

  map.addLayer({
    id: "comuna-wms-layer",
    type: "raster",
    source: "comuna-wms",
    paint: { "raster-opacity": 0.85 },
  });
});
