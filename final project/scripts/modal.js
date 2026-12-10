import { getSavedIds } from "./scripts/storage.js";

let modalEl = null;
let triggerEl = null;

export function setupModal(onSaveClick) {
  modalEl = document.querySelector("#treatment-modal");
  if (!modalEl) return;

  const closeBtn = modalEl.querySelector("#close-modal-btn");
  const doneBtn = modalEl.querySelector("#done-modal-btn");
  const saveBtn = modalEl.querySelector("#modal-save-btn");

  closeBtn?.addEventListener("click", () => modalEl.close());
  doneBtn?.addEventListener("click", () => modalEl.close());

  modalEl.addEventListener("click", (event) => {
    if (event.target === modalEl) {
      modalEl.close();
    }
  });

  modalEl.addEventListener("close", () => {
    if (triggerEl) {
      triggerEl.focus();
    }
  });

  saveBtn?.addEventListener("click", () => {
    const id = saveBtn.dataset.id;
    if (id && onSaveClick) {
      onSaveClick(id);
      refreshModalSaveButton(id);
    }
  });
}

export function openTreatmentModal(treatment) {
  if (!modalEl || !treatment) return;
  triggerEl = document.activeElement;

  modalEl.querySelector("#modal-title").textContent = treatment.name;
  modalEl.querySelector("#modal-body").innerHTML = `
    <img class="modal-img" src="${treatment.image}" alt="${treatment.name}" loading="lazy">
    <p>${treatment.description}</p>
    <div class="modal-details">
      <div><strong>Category:</strong> ${treatment.category}</div>
      <div><strong>Specialist:</strong> ${treatment.specialist}</div>
      <div><strong>Duration:</strong> ${treatment.durationMin} mins</div>
      <div><strong>Price:</strong> $${treatment.priceUsd}</div>
    </div>
    <p><strong>Aftercare Tip:</strong> ${treatment.aftercareTip}</p>
  `;

  const saveBtn = modalEl.querySelector("#modal-save-btn");
  if (saveBtn) {
    saveBtn.dataset.id = treatment.id;
    refreshModalSaveButton(treatment.id);
  }

  modalEl.showModal();
}

function refreshModalSaveButton(id) {
  const saveBtn = modalEl?.querySelector("#modal-save-btn");
  if (!saveBtn) return;
  const isSaved = getSavedIds().includes(id);
  saveBtn.textContent = isSaved ? "✓ Saved in Session" : "+ Add to Session";
  saveBtn.className = isSaved ? "btn btn-saved" : "btn btn-primary";
}