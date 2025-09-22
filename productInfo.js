const vatButton = document.getElementById("VATButton");
const dropdown = document.getElementById("dropDownMenu");
const tbody = document.getElementById("carTable").querySelector("tbody");

// ----------------- State -----------------
const state = {
  isVATFree: false,
  allCars: [],
  cartype: getProductTypeFromURL(),
  sortBy: null,
};

// ----------------- Initialization -----------------
window.addEventListener("DOMContentLoaded", async () => {
  state.allCars = await getData();
  restorePreferences();
  render();
  attachEventListeners();
  syncPageSelect();
});


// ----------------- Event Listeners -----------------
function attachEventListeners() {
  vatButton.addEventListener("click", () => {
    state.isVATFree = !state.isVATFree;
    saveVATPreference();
    render();
  });

  dropdown.addEventListener("change", (event) => {
    state.sortBy = event.target.value;
    saveSortPreference();
    render();
  });
}

// ----------------- Rendering -----------------
function render() {
  let carsVM = state.allCars.filter(car => car.car_type === state.cartype);

  // Apply VAT
  carsVM = carsVM.map(car => ({
    ...car,
    displayPrice: state.isVATFree ? Math.round(car.cost / 1.25) : car.cost,
  }));

  // Apply sorting
  if (state.sortBy) {
    carsVM.sort(getSortFunction(state.sortBy));
  }

  // Render table
  tbody.innerHTML = carsVM
    .map(car => `<tr><td>${car.car_name}</td><td>${car.displayPrice} kr/dag</td></tr>`)
    .join("");

  // Sync UI controls
  vatButton.checked = state.isVATFree;
  if (state.sortBy) dropdown.value = state.sortBy;

  //Update Title
}

// ----------------- Sorting -----------------
function getSortFunction(criteria) {
  switch (criteria) {
    case "nameAsc":
      return (a, b) => a.car_name.toLowerCase().localeCompare(b.car_name.toLowerCase());
    case "nameDesc":
      return (a, b) => b.car_name.toLowerCase().localeCompare(a.car_name.toLowerCase());
    case "priceAsc":
      return (a, b) => a.cost - b.cost;
    case "priceDesc":
      return (a, b) => b.cost - a.cost;
    default:
      return () => 0;
  }
}

// ----------------- Preferences -----------------
function restorePreferences() {
  const savedVAT = localStorage.getItem("isVATFree");
  if (savedVAT === "true") state.isVATFree = true;

  const savedSort = localStorage.getItem("sortBy");
  if (savedSort) state.sortBy = savedSort;
}

function saveVATPreference() {
  localStorage.setItem("isVATFree", state.isVATFree.toString());
}

function saveSortPreference() {
  localStorage.setItem("sortBy", state.sortBy);
}

// ----------------- Utilities -----------------
function getProductTypeFromURL() {
  return new URLSearchParams(window.location.search).get("cartype");
}

async function getData() {
  const url = window._env_.SUPABASE_API_URL;
  const headers = new Headers({ apikey: window._env_.SUPABASE_ANON_KEY });

  try {
    const response = await fetch(url, { method: "GET", headers });
    if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error("Error fetching cars:", error);
    return [];
  }
}

function syncPageSelect() {
  // Map cartype to option value
  const mapping = {
    small_car: "products.html?cartype=small_car",
    big_car: "products.html?cartype=big_car",
    caravan: "products.html?cartype=caravan"
  };

  pageSelect.value = mapping[state.cartype] || "products.html?cartype=small_car";
}