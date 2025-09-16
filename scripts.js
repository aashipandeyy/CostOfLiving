const API_KEY = "LC5b2c0bdb19ea4f80bb04bb8b64366fd8";

const grantPanel = document.querySelector("#grant-panel");
const searchPanel = document.querySelector("#search-panel");
const loadingPanel = document.querySelector("#loading-panel");
const infoPanel = document.querySelector("#info-panel");

const tabYour = document.querySelector("#tab-your");
const tabSearch = document.querySelector("#tab-search");

const btnGrant = document.querySelector("#btn-grant");
const searchForm = document.querySelector("#search-panel");
const searchInput = document.querySelector("#input-search");

const cityTitle = document.querySelector("#city-title");
const flagIcon = document.querySelector("#flag-icon");
const costDesc = document.querySelector("#cost-desc");
const rentValue = document.querySelector("#rent-value");
const transportValue = document.querySelector("#transport-value");
const groceriesValue = document.querySelector("#groceries-value");
const restaurantsValue = document.querySelector("#restaurants-value");
const notes = document.querySelector("#notes");

let currentTab = tabYour;
currentTab.classList.add("current-tab");

getFromSessionStorage();

tabYour.addEventListener("click", () => switchTab(tabYour));
tabSearch.addEventListener("click", () => switchTab(tabSearch));

function hideAll() {
  grantPanel.style.display = "none";
  searchPanel.style.display = "none";
  loadingPanel.style.display = "none";
  infoPanel.style.display = "none";
  notes.style.display = "none";
}

function switchTab(clickedTab) {
  if (currentTab !== clickedTab) {
    currentTab.classList.remove("current-tab");
    currentTab = clickedTab;
    currentTab.classList.add("current-tab");
    hideAll();
    if (currentTab === tabYour) {
      getFromSessionStorage();
    } else {
      searchPanel.style.display = "flex";
    }
  }
}

function getFromSessionStorage() {
  let localCoords = sessionStorage.getItem("user-coords");
  if (!localCoords) {
    grantPanel.style.display = "flex";
  } else {
    const coords = JSON.parse(localCoords);
    fetchCityByCoords(coords.lat, coords.lon);
  }
}

btnGrant.addEventListener("click", getLocation);
function getLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userCoords = {
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        };
        sessionStorage.setItem("user-coords", JSON.stringify(userCoords));
        fetchCityByCoords(userCoords.lat, userCoords.lon);
      },
      () => {
        hideAll();
        notes.innerText = "You denied the request for Geolocation.";
      }
    );
  } else {
    hideAll();
    notes.style.display = "block";
    notes.innerText = "Geolocation is not supported by this browser.";
  }
}

async function fetchCityByCoords(lat, lon) {
  hideAll();
  loadingPanel.style.display = "flex";
  try {
    const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
    const data = await res.json();
    const city = data.city || data.locality;
    fetchCityCost(city);
  } catch {
    hideAll();
    showError("Failed to detect location.");
  }
}

searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (searchInput.value.trim()) {
    fetchCityCost(searchInput.value.trim());
  }
});

async function fetchCityCost(city) {
  hideAll();
  loadingPanel.style.display = "flex";
  try {
    const res = await fetch(`https://api.livingcost.org/v1/cities?query=${encodeURIComponent(city)}&key=${API_KEY}`);
    const data = await res.json();
    if (!data || !data[0]) throw new Error("City not found");
    updateUI(data[0]);
  } catch (err) {
    showError(err.message);
  }
}

function updateUI(cityData) {
  hideAll();
  infoPanel.style.display = "flex";
  cityTitle.innerText = `${cityData.city}, ${cityData.country}`;
  flagIcon.src = `https://flagsapi.com/${cityData.country_code}/flat/32.png`;
  costDesc.innerText = `Cost of living index: ${cityData.cost_index || "N/A"}`;
  rentValue.innerText = `$${cityData.rent || "N/A"}`;
  transportValue.innerText = `$${cityData.transport || "N/A"}`;
  groceriesValue.innerText = `$${cityData.groceries || "N/A"}`;
  restaurantsValue.innerText = `$${cityData.restaurants || "N/A"}`;
  notes.innerText = cityData.notes || "";
}

function showError(message) {
  hideAll();
  notes.style.display = "block";
  notes.innerText = `Error: ${message}`;
}
