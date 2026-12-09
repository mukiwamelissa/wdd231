const SAVED_KEY = "vg_saved_treatments";
const VIEW_KEY = "vg_view_mode";
const BOOKING_KEY = "vg_booking_info";

export function getSavedIds() {
  const saved = localStorage.getItem(SAVED_KEY);
  return saved ? JSON.parse(saved) : [];
}

export function toggleSavedTreatment(id) {
  const ids = getSavedIds();
  const updated = ids.includes(id)
    ? ids.filter((itemId) => itemId !== id)
    : [...ids, id];
  localStorage.setItem(SAVED_KEY, JSON.stringify(updated));
  return updated;
}

export function clearSavedTreatments() {
  localStorage.removeItem(SAVED_KEY);
}

export function getSavedViewMode() {
  return localStorage.getItem(VIEW_KEY) || "grid";
}

export function saveViewMode(mode) {
  localStorage.setItem(VIEW_KEY, mode);
}

export function saveBooking(details) {
  localStorage.setItem(BOOKING_KEY, JSON.stringify(details));
}

export function getSavedBooking() {
  const data = localStorage.getItem(BOOKING_KEY);
  return data ? JSON.parse(data) : null;
}