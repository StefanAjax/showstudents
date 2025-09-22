const vatButton = document.getElementById("VATButton");

let isVATFree = false;   // user preference
let allCars = [];        // full dataset
let carsVM = [];         // filtered + VAT-adjusted view

window.addEventListener("DOMContentLoaded", () => {
  mainScript();
});

vatButton.addEventListener("click", () => {
  isVATFree = !isVATFree;

  carsVM = prepareViewModel(allCars);
  render(carsVM);

  // Save preference
  localStorage.setItem("isVATFree", isVATFree.toString());
  vatButton.checked = isVATFree;
});

async function mainScript() {
  allCars = await getData();          // assign dataset once
  checkVATPreference();               // restore VAT setting before rendering
  carsVM = prepareViewModel(allCars); // create initial VM
  render(carsVM);
}

function prepareViewModel(allCars) {
  const cartypeParam = getProductTypeFromURL();

  const filteredCars = allCars.filter(
    (car) => car.car_type === cartypeParam
  );

  return filteredCars.map((car) => ({
    ...car,
    displayPrice: isVATFree ? Number(car.cost) / 1.25 : car.cost,
  }));
}

async function getData() {
  const url = window._env_.SUPABASE_API_URL;
  const headers = new Headers();
  headers.append("apikey", window._env_.SUPABASE_ANON_KEY);

  try {
    const response = await fetch(url, { method: "GET", headers });
    if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error("Error fetching cars:", error);
    return [];
  }
}

function getProductTypeFromURL() {
  const params = new URLSearchParams(window.location.search);
  return params.get("cartype");
}

function render(carsVM) {
  const tbody = document.getElementById("carTable").querySelector("tbody");
  tbody.innerHTML = carsVM
    .map((car) => `<tr><td>${car.car_name}</td><td>${car.displayPrice}</td></tr>`)
    .join("");
}

function checkVATPreference() {
  const savedPreference = localStorage.getItem("isVATFree");
  if (savedPreference === "true") {
    isVATFree = true;
    vatButton.checked = true;
  }
}