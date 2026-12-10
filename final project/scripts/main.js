import { getTreatments } from "./scripts/api.js";
import {
  getSavedIds,
  toggleSavedTreatment,
  clearSavedTreatments,
  getSavedViewMode,
  saveViewMode,
  saveBooking,
  getSavedBooking,
} from "./scripts/storage.js";
import { setupModal, openTreatmentModal } from "./scripts/modal.js";

let allTreatments = [];

document.addEventListener("DOMContentLoaded", async () => {
  setupNavMenu();
  updateSessionCount();
  setupModal(handleToggleSave);

  const page = document.body.dataset.page;

  try {
    allTreatments = await getTreatments("./data/treatments.json");

    if (page === "home") {
      showFeaturedTreatments(allTreatments);
    } else if (page === "services") {
      setupServicesPage(allTreatments);
    } else if (page === "appointments") {
      setupAppointmentsPage(allTreatments);
    }
  } catch (error) {
    showNotice(
      "Unable to load treatments right now. Please run this folder using a local web server.",
      true
    );
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const navMenu = document.getElementById("primary-nav");
  const hamburger = document.getElementById("hamburger-menu");

  hamburger.addEventListener("click", () => {
    navMenu.classList.toggle("open");
  });
});

function updateSessionCount() {
  const count = getSavedIds().length;
  document.querySelectorAll(".session-count").forEach((el) => {
    el.textContent = count;
  });
}

function showNotice(message, isError = false) {
  const area = document.querySelector("#status-area");
  if (area) {
    area.innerHTML = `<div class="notice ${isError ? "error" : ""}">${message}</div>`;
  }
}

function handleToggleSave(id) {
  toggleSavedTreatment(id);
  updateSessionCount();

  const page = document.body.dataset.page;
  if (page === "home") {
    showFeaturedTreatments(allTreatments);
  } else if (page === "services") {
    filterAndRenderServices();
  } else if (page === "appointments") {
    renderSavedSession(allTreatments);
  }
}

function buildTreatmentCard(item, savedIds) {
  const isSaved = savedIds.includes(item.id);
  return `
    <article class="card">
      <div class="card-img-wrap">
        <img src="${item.image}" alt="${item.name}" loading="lazy">
        <span class="category-pill">${item.category}</span>
      </div>
      <div class="card-content">
        <h3 class="card-title">${item.name}</h3>
        <div class="card-specialist">Specialist: ${item.specialist}</div>
        <div class="card-info">
          <span>⏱ ${item.durationMin} mins</span>
          <span>★ ${item.rating}</span>
        </div>
        <p class="card-desc">${item.description}</p>
        <div class="card-bottom">
          <span class="price">$${item.priceUsd}</span>
          <div class="card-btns">
            <button type="button" class="btn btn-outline details-btn" data-id="${item.id}">Details</button>
            <button type="button" class="btn ${isSaved ? "btn-saved" : "btn-secondary"} save-btn" data-id="${item.id}">
              ${isSaved ? "✓ Saved" : "+ Save"}
            </button>
          </div>
        </div>
      </div>
    </article>
  `;
}

function attachCardListeners(container) {
  container.querySelectorAll(".details-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const found = allTreatments.find((t) => t.id === btn.dataset.id);
      openTreatmentModal(found);
    });
  });

  container.querySelectorAll(".save-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      handleToggleSave(btn.dataset.id);
    });
  });
}

/* Home Page: 3 Highlighted Treatments */
function showFeaturedTreatments(treatments) {
  const grid = document.querySelector("#featured-list");
  if (!grid) return;

  const savedIds = getSavedIds();
  const topThree = treatments.filter((t) => t.rating >= 4.9).slice(0, 3);
  grid.innerHTML = topThree.map((t) => buildTreatmentCard(t, savedIds)).join("");
  attachCardListeners(grid);
}

function setupServicesPage(treatments) {
  const searchInput = document.querySelector("#search-input");
  const categorySelect = document.querySelector("#category-select");
  const sortSelect = document.querySelector("#sort-select");
  const gridBtn = document.querySelector("#grid-view-btn");
  const listBtn = document.querySelector("#list-view-btn");
  const listContainer = document.querySelector("#services-list");

  const currentView = getSavedViewMode();
  applyView(currentView, listContainer, gridBtn, listBtn);

  gridBtn.addEventListener("click", () => {
    saveViewMode("grid");
    applyView("grid", listContainer, gridBtn, listBtn);
  });

  listBtn.addEventListener("click", () => {
    saveViewMode("list");
    applyView("list", listContainer, gridBtn, listBtn);
  });

  searchInput.addEventListener("input", filterAndRenderServices);
  categorySelect.addEventListener("change", filterAndRenderServices);
  sortSelect.addEventListener("change", filterAndRenderServices);

  filterAndRenderServices();
}

function applyView(mode, container, gridBtn, listBtn) {
  if (!container) return;
  container.className = mode === "list" ? "cards-list" : "cards-grid";
  gridBtn?.classList.toggle("active", mode === "grid");
  listBtn?.classList.toggle("active", mode === "list");
}

function filterAndRenderServices() {
  const query = (document.querySelector("#search-input")?.value || "").trim().toLowerCase();
  const category = document.querySelector("#category-select")?.value || "all";
  const sort = document.querySelector("#sort-select")?.value || "default";
  const container = document.querySelector("#services-list");
  const countText = document.querySelector("#results-count");

  let results = allTreatments.filter((item) => {
    const matchesText =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query);
    const matchesCat = category === "all" || item.category === category;
    return matchesText && matchesCat;
  });

  if (sort === "price-low") {
    results = [...results].sort((a, b) => a.priceUsd - b.priceUsd);
  } else if (sort === "price-high") {
    results = [...results].sort((a, b) => b.priceUsd - a.priceUsd);
  }

  if (countText) {
    countText.textContent = `Showing ${results.length} of ${allTreatments.length} treatments`;
  }

  if (results.length === 0) {
    container.innerHTML = `<div class="notice">No matching treatments found. Try a different search term or category.</div>`;
    return;
  }

  const savedIds = getSavedIds();
  container.innerHTML = results.map((item) => buildTreatmentCard(item, savedIds)).join("");
  attachCardListeners(container);
}

function setupAppointmentsPage(treatments) {
  renderSavedSession(treatments);

  const clearBtn = document.querySelector("#clear-btn");
  clearBtn?.addEventListener("click", () => {
    clearSavedTreatments();
    updateSessionCount();
    renderSavedSession(treatments);
  });

  const form = document.querySelector("#booking-form");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const savedItems = treatments.filter((t) => getSavedIds().includes(t.id));
    const totalPrice = savedItems.reduce((sum, item) => sum + item.priceUsd, 0);

    const record = {
      name: data.get("name"),
      email: data.get("email"),
      date: data.get("date"),
      notes: data.get("notes"),
      count: savedItems.length,
      totalPrice,
    };

    saveBooking(record);
    showSavedBooking(record);
    form.reset();
  });

  const existingBooking = getSavedBooking();
  if (existingBooking) {
    showSavedBooking(existingBooking);
  }
}

function renderSavedSession(treatments) {
  const listEl = document.querySelector("#saved-list");
  const countEl = document.querySelector("#total-count");
  const priceEl = document.querySelector("#total-price");
  if (!listEl) return;

  const savedIds = getSavedIds();
  const savedItems = treatments.filter((t) => savedIds.includes(t.id));
  const totalPrice = savedItems.reduce((sum, item) => sum + item.priceUsd, 0);

  if (countEl) countEl.textContent = savedItems.length;
  if (priceEl) priceEl.textContent = `$${totalPrice}`;

  if (savedItems.length === 0) {
    listEl.innerHTML = `<p>No treatments saved yet. Go to <a href="services.html">Services</a> to pick treatments.</p>`;
    return;
  }

  listEl.innerHTML = savedItems
    .map(
      (item) => `
      <div class="saved-row">
        <div>
          <strong>${item.name}</strong> (${item.durationMin} mins — $${item.priceUsd})
        </div>
        <div class="card-btns">
          <button type="button" class="btn btn-outline details-btn" data-id="${item.id}">Details</button>
          <button type="button" class="btn btn-secondary save-btn" data-id="${item.id}">Remove</button>
        </div>
      </div>
    `
    )
    .join("");

  attachCardListeners(listEl);
}

function showSavedBooking(record) {
  const box = document.querySelector("#booking-status");
  if (!box) return;
  box.innerHTML = `
    <div class="notice">
      <strong>Appointment Request Saved</strong><br>
      Client: ${record.name} | Preferred Date: ${record.date} | Treatments: ${record.count} | Estimated Total: <strong>$${record.totalPrice}</strong>
    </div>
  `;
}