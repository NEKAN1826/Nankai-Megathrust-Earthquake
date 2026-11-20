
/* Leaflet Code */
/* Setup Leaflet Map */
var southWest = L.latLng(20, 100),
  northEast = L.latLng(50, 161),
  bounds = L.latLngBounds(southWest, northEast);

var map = L.map("nankaiMap", {
  maxBounds: bounds,
});

map.setView([34.42, 135, 30], 5.4);

var layerControl = L.control.layers().addTo(map);

var OpenStreetMap_DE = L.tileLayer(
  "https://tile.openstreetmap.de/{z}/{x}/{y}.png",
  {
    maxZoom: 18,
    minZoom: 3.5,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  },
);

OpenStreetMap_DE.addTo(map);
/* Fetch json Files */
async function fetchJson(path) {
  const apiCallPromise = await fetch(path);
  const apiCallObj = await apiCallPromise.json();
  return apiCallObj;
}

async function geoToMap(geojson, style) {
  let data = await geojson;
  return L.geoJSON(data, { style, onEachFeature: addPopups });
}

async function processLayers(layerObj) {
  try {
    var overlayMaps = {};
    let visibleLayer;
    for (key in layerObj) {
      let tempJson = await layerObj[key];
      let style = tempJson.style || "";
      let group = [];
      tempJson.features.forEach((feature) => {
        let tempGeo = L.geoJSON(feature, {
          style,
          onEachFeature: addPopups,
        });
        group.push(tempGeo);
      });
      /* console.log(tempJson.name); */
      let layerGroup = L.layerGroup(group);
      if (tempJson.visible) {
        layerGroup.addTo(map);
      }
      layerControl.addOverlay(layerGroup, key);
    }
  } catch (error) {
    console.log(error);
  }
}

const geojsonFiles = {
  Risszonen: fetchJson("data/nankai_rupture_zones.geojson"),
  "Mögliche Beben": fetchJson("data/common_nankai_rupture_zones.geojson"),
  Erdplatten: fetchJson("data/PB2002_plates.json"),
  "Nankai-Trog": fetchJson("data/testboundary.geojson"),
};

let plateStyle = {
  smoothFactor: 2,
  fillColor: "gray",
  fillOpacity: 0.2,
  color: "gray",
  weight: 2,
  opacity: 0.6,
};

processLayers(geojsonFiles);

function addPopups(feature, layer) {
  if (!feature) return;
  let popupContent = "";
  if (feature.properties.name) {
    if (feature.properties.ruptureGroup) {
      popupContent += `<h4 style="color:black">${feature.properties.ruptureGroup}</h4><p>${feature.properties.name}</p>`;
    } else {
      popupContent += `<h4 style="color:black">${feature.properties.name}</h4>`;
    }
  }

  if (feature.properties.description)
    popupContent += `<p>${feature.properties.description}</p>`;
  layer.bindPopup(popupContent);
}
