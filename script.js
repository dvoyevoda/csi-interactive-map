const MAP_WIDTH = 2550;
const MAP_HEIGHT = 3300;

const CODE_COORDINATES = {
  "6N": [565, 1284],
  "3N": [781, 1633.5],
  "1C": [1059.5, 1594],
  "1M": [840, 1063.5],
  "2R": [1067, 1357.5],
  "1N": [1108, 1818],
  "2H": [746, 1454],
  "1H": [744, 1577],
  "4N": [937, 1454.5],
  "5N": [1111, 1454.5],
  "2N": [935.5, 1818],
  "1R": [976, 1310],
  "2M": [1002, 1064],
  "6S": [791.5, 2373.5],
  "3S": [791.5, 2268.5],
  "2S": [926.5, 2084],
  "5S": [1107.5, 2449],
  "1L": [987, 2228.5],
  "1S": [1107.5, 2083.5],
  "1P": [928, 1949.5],
  "4S": [932, 2449],
  "2A": [675, 1797],
  "1A": [677, 2094],
  "3A": [543, 1950],
};

const DIRECTORY_ENTRIES = [
  { office: "Astrophysical Observatory", code: "6N", zone: "North Campus" },
  { office: "School of Business", code: "3N", zone: "North Campus" },
  { office: "Campus Center", code: "1C", zone: "North Campus" },
  {
    office: "Campus Services and Central Plant",
    code: "1M",
    zone: "North Campus",
  },
  { office: "Children's Center", code: "2R", zone: "North Campus" },
  { office: "Computer Science", code: "1N", zone: "North Campus" },
  { office: "Dolphin Cove (North)", code: "2H", zone: "North Campus" },
  { office: "Dolphin Cove (South)", code: "1H", zone: "North Campus" },
  {
    office: "Engineering and Environmental Science",
    code: "1N",
    zone: "North Campus",
  },
  { office: "Engineering Technologies", code: "4N", zone: "North Campus" },
  {
    office: "Health Sciences (School of Physical Therapy)",
    code: "5N",
    zone: "North Campus",
  },
  { office: "History (Marchi Hall)", code: "2N", zone: "North Campus" },
  { office: "Physics and Astronomy", code: "1N", zone: "North Campus" },
  {
    office: "Political Science, Economics, and Philosophy (Marchi Hall)",
    code: "2N",
    zone: "North Campus",
  },
  {
    office: "Sports and Recreation Center",
    code: "1R",
    zone: "North Campus",
  },
  { office: "Academic Building", code: "2M", zone: "North Campus" },
  { office: "Biology", code: "6S", zone: "South Campus" },
  { office: "Chemistry", code: "6S", zone: "South Campus" },
  { office: "School of Education", code: "3S", zone: "South Campus" },
  { office: "English", code: "2S", zone: "South Campus" },
  {
    office: "Health Sciences (School of Nursing, Marcus Hall)",
    code: "5S",
    zone: "South Campus",
  },
  { office: "Library", code: "1L", zone: "South Campus" },
  { office: "Mathematics", code: "1S", zone: "South Campus" },
  { office: "Media Culture", code: "1P", zone: "South Campus" },
  {
    office: "Performing and Creative Arts",
    code: "1P",
    zone: "South Campus",
  },
  { office: "Psychology", code: "4S", zone: "South Campus" },
  { office: "Social Work", code: "2A", zone: "South Campus" },
  { office: "Sociology and Anthropology", code: "4S", zone: "South Campus" },
  { office: "World Languages and Literatures", code: "2S", zone: "South Campus" },
  { office: "Center for the Arts", code: "1P", zone: "Administration Loop" },
  { office: "North Administration", code: "2A", zone: "Administration Loop" },
  { office: "South Administration", code: "1A", zone: "Administration Loop" },
  { office: "West Administration", code: "3A", zone: "Administration Loop" },
];

const markersLayer = document.getElementById("markersLayer");
const directoryList = document.getElementById("directoryList");
const detailsCode = document.querySelector(".details-code");
const detailsZones = document.querySelector(".details-zones");
const detailsList = document.querySelector(".details-list");

const locations = aggregateLocations(DIRECTORY_ENTRIES);
const markerByCode = new Map();

renderMarkers();
renderDirectory();
setActiveLocation(locations.find((location) => location.code === "1C") ?? locations[0]);

function aggregateLocations(entries) {
  const byCode = new Map();

  for (const entry of entries) {
    const coordinates = CODE_COORDINATES[entry.code];
    if (!coordinates) {
      console.warn(`No coordinates configured for ${entry.code}`);
      continue;
    }

    if (!byCode.has(entry.code)) {
      byCode.set(entry.code, {
        code: entry.code,
        x: coordinates[0],
        y: coordinates[1],
        offices: [],
        zones: [],
      });
    }

    const location = byCode.get(entry.code);
    location.offices.push(entry.office);
    if (!location.zones.includes(entry.zone)) {
      location.zones.push(entry.zone);
    }
  }

  return [...byCode.values()].sort((a, b) => a.y - b.y || a.x - b.x);
}

function renderMarkers() {
  for (const location of locations) {
    const marker = document.createElement("button");
    marker.type = "button";
    marker.className = "map-marker";
    marker.textContent = location.code;
    marker.style.left = `${(location.x / MAP_WIDTH) * 100}%`;
    marker.style.top = `${(location.y / MAP_HEIGHT) * 100}%`;
    marker.setAttribute(
      "aria-label",
      `${location.code}: ${location.offices.join(", ")}`
    );

    marker.addEventListener("mouseenter", () => setActiveLocation(location));
    marker.addEventListener("focus", () => setActiveLocation(location));
    marker.addEventListener("click", () => setActiveLocation(location));

    markerByCode.set(location.code, marker);
    markersLayer.appendChild(marker);
  }
}

function renderDirectory() {
  for (const location of locations) {
    const item = document.createElement("li");
    item.className = "directory-item";

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.innerHTML = `<span class="code-pill">${location.code}</span>${location.offices[0]}`;

    trigger.addEventListener("click", () => {
      setActiveLocation(location);
      const marker = markerByCode.get(location.code);
      marker?.focus({ preventScroll: true });
      marker?.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    item.appendChild(trigger);
    directoryList.appendChild(item);
  }
}

function setActiveLocation(location) {
  if (!location) {
    return;
  }

  for (const marker of markerByCode.values()) {
    marker.classList.remove("active");
  }

  const activeMarker = markerByCode.get(location.code);
  activeMarker?.classList.add("active");

  detailsCode.textContent = `${location.code} Location`;
  detailsZones.textContent = `Zone: ${location.zones.join(" / ")}`;

  detailsList.innerHTML = "";
  for (const office of location.offices) {
    const li = document.createElement("li");
    li.textContent = office;
    detailsList.appendChild(li);
  }
}
