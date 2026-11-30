/**
 * StayFinder Tenant Dashboard Script (Phase 1 UI)
 * Powers property search & multi-criteria filtering, favourites, and booking status view.
 */

import {
  formatCurrency,
  formatDate,
  escapeHtml,
  getFacilityIcon,
  truncateText,
} from '../utils/formatters.js';
import { renderEmptyState, showToast } from '../utils/ui.js';
import {
  getPreviewUser,
  clearPreviewSession,
  getPreviewProperties,
  getPreviewFavourites,
  togglePreviewFavourite,
  getPreviewBookings,
} from '../utils/phase1PreviewData.js';

const tabButtons = document.querySelectorAll('[data-tenant-tab]');
const tabSections = {
  explore: document.getElementById('tab-explore'),
  favourites: document.getElementById('tab-favourites'),
  bookings: document.getElementById('tab-bookings'),
};

const greetingNameEl = document.getElementById('tenant-greeting-name');
const favCountBadge = document.getElementById('fav-count-badge');
const bookingCountBadge = document.getElementById('booking-count-badge');
const propertiesGrid = document.getElementById('tenant-properties-grid');
const favouritesGrid = document.getElementById('favourites-grid');
const bookingsContainer = document.getElementById('tenant-bookings-container');
const resultsCountEl = document.getElementById('results-count');

// Filter Elements
const locationInput = document.getElementById('filter-location');
const budgetRange = document.getElementById('filter-budget');
const budgetLabel = document.getElementById('filter-budget-label');
const typeSelect = document.getElementById('filter-type');
const roomSelect = document.getElementById('filter-room');
const foodSelect = document.getElementById('filter-food');
const genderSelect = document.getElementById('filter-gender');
const availableOnlyToggle = document.getElementById('filter-available-only');
const facilityCheckboxes = document.querySelectorAll('.filter-facility');
const sortSelect = document.getElementById('sort-properties');
const clearFiltersBtn = document.getElementById('clear-filters-btn');
const logoutBtn = document.getElementById('tenant-logout-btn');

/**
 * Switches between Explore, Favourites, and My Bookings tabs.
 * @param {'explore'|'favourites'|'bookings'} tabKey
 */
function switchTab(tabKey) {
  tabButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tenantTab === tabKey);
  });

  Object.entries(tabSections).forEach(([key, section]) => {
    section?.classList.toggle('d-none', key !== tabKey);
  });

  if (tabKey === 'favourites') renderFavouritesTab();
  if (tabKey === 'bookings') renderBookingsTab();
}

/**
 * Builds HTML for a property card with favourite button and details link.
 * @param {object} item
 * @param {string[]} favIds
 * @returns {string}
 */
function buildPropertyCardHtml(item, favIds) {
  const isFav = favIds.includes(item.id);
  const coverImg = item.images?.[0] || './assets/images/placeholder-property.svg';

  const facilityPills = (item.facilities || [])
    .slice(0, 4)
    .map(
      (fac) => `
      <span class="sf-facility-pill">
        <i class="bi ${getFacilityIcon(fac)}"></i>${escapeHtml(fac)}
      </span>`
    )
    .join('');

  const availabilityBadge =
    item.isAvailable && item.availableBeds > 0
      ? `<span class="badge bg-success-subtle text-success border border-success-subtle">${item.availableBeds} beds left</span>`
      : `<span class="badge bg-secondary-subtle text-secondary border">Currently Full</span>`;

  return `
    <div class="col-md-6 col-xl-4">
      <article class="sf-property-card">
        <div class="sf-property-img-wrap">
          <img src="${escapeHtml(coverImg)}" alt="${escapeHtml(item.name)}" />
          <span class="sf-property-type-badge">${escapeHtml(item.type)} · ${escapeHtml(item.gender)}</span>
          <button
            type="button"
            class="sf-fav-btn ${isFav ? 'active' : ''}"
            data-toggle-fav="${escapeHtml(item.id)}"
            title="${isFav ? 'Remove from favourites' : 'Save to favourites'}"
            aria-label="Toggle favourite"
          >
            <i class="bi ${isFav ? 'bi-heart-fill' : 'bi-heart'}"></i>
          </button>
        </div>

        <div class="p-3 p-xl-4 d-flex flex-column flex-grow-1">
          <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
            <div>
              <h5 class="mb-1 fs-6 fw-bold">${escapeHtml(item.name)}</h5>
              <p class="text-muted small mb-0">
                <i class="bi bi-geo-alt-fill text-primary me-1"></i>${escapeHtml(item.location)}
              </p>
            </div>
            ${availabilityBadge}
          </div>

          <p class="text-muted small mb-2">${escapeHtml(truncateText(item.description, 85))}</p>

          <div class="d-flex flex-wrap gap-1 my-2">
            ${facilityPills}
          </div>

          <div class="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
            <div>
              <span class="fs-5 fw-bold text-primary">${formatCurrency(item.rent)}</span>
              <span class="text-muted small">/mo</span>
              <div class="text-muted" style="font-size: 0.76rem;">
                ${escapeHtml(item.roomType)} · ${escapeHtml(item.food)}
              </div>
            </div>
            <a href="./property-details.html?id=${encodeURIComponent(item.id)}" class="btn btn-primary btn-sm">
              View Details
            </a>
          </div>
        </div>
      </article>
    </div>
  `;
}

/**
 * Applies all selected filters and sorting rules to properties.
 */
function renderExploreProperties() {
  const allProperties = getPreviewProperties();
  const favIds = getPreviewFavourites();

  const query = (locationInput?.value || '').trim().toLowerCase();
  const maxBudget = Number(budgetRange?.value || 20000);
  const type = typeSelect?.value || 'all';
  const room = roomSelect?.value || 'all';
  const food = foodSelect?.value || 'all';
  const gender = genderSelect?.value || 'all';
  const availableOnly = availableOnlyToggle?.checked ?? false;
  const requiredFacilities = Array.from(facilityCheckboxes)
    .filter((cb) => cb.checked)
    .map((cb) => cb.value.toLowerCase());

  if (budgetLabel) {
    budgetLabel.textContent = maxBudget >= 20000 ? 'Any' : `Up to ${formatCurrency(maxBudget)}`;
  }

  let filtered = allProperties.filter((prop) => {
    const matchesQuery =
      !query ||
      prop.location.toLowerCase().includes(query) ||
      prop.name.toLowerCase().includes(query) ||
      (prop.address || '').toLowerCase().includes(query);

    const matchesBudget = maxBudget >= 20000 || Number(prop.rent) <= maxBudget;
    const matchesType = type === 'all' || prop.type === type;
    const matchesRoom = room === 'all' || prop.roomType === room;
    const matchesFood = food === 'all' || prop.food === food;
    const matchesGender = gender === 'all' || prop.gender === gender;
    const matchesAvailability = !availableOnly || (prop.isAvailable && prop.availableBeds > 0);

    const propFacilities = (prop.facilities || []).map((f) => f.toLowerCase());
    const matchesFacilities = requiredFacilities.every((req) => propFacilities.includes(req));

    return (
      matchesQuery &&
      matchesBudget &&
      matchesType &&
      matchesRoom &&
      matchesFood &&
      matchesGender &&
      matchesAvailability &&
      matchesFacilities
    );
  });

  // Apply sorting
  const sortBy = sortSelect?.value || 'default';
  if (sortBy === 'rent-asc') {
    filtered = [...filtered].sort((a, b) => Number(a.rent) - Number(b.rent));
  } else if (sortBy === 'rent-desc') {
    filtered = [...filtered].sort((a, b) => Number(b.rent) - Number(a.rent));
  } else if (sortBy === 'beds-desc') {
    filtered = [...filtered].sort((a, b) => Number(b.availableBeds) - Number(a.availableBeds));
  }

  if (resultsCountEl) {
    resultsCountEl.textContent = `Showing ${filtered.length} ${
      filtered.length === 1 ? 'property' : 'properties'
    }`;
  }

  if (!propertiesGrid) return;

  if (filtered.length === 0) {
    renderEmptyState(propertiesGrid, {
      icon: 'bi-buildings',
      title: 'No properties match your filters',
      message: 'Try increasing your budget or unchecking a few amenities to see more stays.',
    });
    return;
  }

  propertiesGrid.innerHTML = filtered.map((prop) => buildPropertyCardHtml(prop, favIds)).join('');
}

/**
 * Renders saved favourite properties.
 */
function renderFavouritesTab() {
  const favIds = getPreviewFavourites();
  const favProperties = getPreviewProperties().filter((p) => favIds.includes(p.id));

  if (favCountBadge) favCountBadge.textContent = String(favProperties.length);
  if (!favouritesGrid) return;

  if (favProperties.length === 0) {
    renderEmptyState(favouritesGrid, {
      icon: 'bi-heart',
      title: 'No saved properties yet',
      message: 'Tap the heart icon on any PG, mess, or hostel card to shortlist it here.',
    });
    return;
  }

  favouritesGrid.innerHTML = favProperties
    .map((prop) => buildPropertyCardHtml(prop, favIds))
    .join('');
}

/**
 * Renders tenant's booking/enquiry request history.
 */
function renderBookingsTab() {
  const bookings = getPreviewBookings();
  if (bookingCountBadge) bookingCountBadge.textContent = String(bookings.length);
  if (!bookingsContainer) return;

  if (bookings.length === 0) {
    renderEmptyState(bookingsContainer, {
      icon: 'bi-calendar2-x',
      title: 'No booking enquiries sent yet',
      message: 'Open any property and submit an enquiry request to track landlord responses here.',
    });
    return;
  }

  const rowsHtml = bookings
    .map((req) => {
      const statusClass =
        req.status === 'Accepted'
          ? 'sf-status-accepted'
          : req.status === 'Rejected'
            ? 'sf-status-rejected'
            : 'sf-status-pending';

      return `
        <tr>
          <td class="fw-semibold">
            <a href="./property-details.html?id=${encodeURIComponent(req.propertyId)}">
              ${escapeHtml(req.propertyName)}
            </a>
          </td>
          <td>${escapeHtml(formatDate(req.moveInDate) || req.moveInDate)}</td>
          <td class="small text-muted">${escapeHtml(truncateText(req.message, 75))}</td>
          <td>
            <span class="sf-status-badge ${statusClass}">
              ${escapeHtml(req.status)}
            </span>
          </td>
          <td class="small text-muted">${escapeHtml(formatDate(req.createdAt))}</td>
        </tr>
      `;
    })
    .join('');

  bookingsContainer.innerHTML = `
    <div class="sf-card overflow-hidden">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light">
            <tr>
              <th>Property</th>
              <th>Preferred Move-In</th>
              <th>Message</th>
              <th>Status</th>
              <th>Sent On</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/**
 * Reads optional query params (?location=...&type=...&budget=...) passed from landing page.
 */
function applyUrlQueryParams() {
  const params = new URLSearchParams(window.location.search);
  const locationParam = params.get('location');
  const typeParam = params.get('type');
  const budgetParam = params.get('budget');

  if (locationParam && locationInput) locationInput.value = locationParam;
  if (typeParam && typeSelect) typeSelect.value = typeParam;
  if (budgetParam && budgetRange) budgetRange.value = budgetParam;
}

function updateCounts() {
  if (favCountBadge) favCountBadge.textContent = String(getPreviewFavourites().length);
  if (bookingCountBadge) bookingCountBadge.textContent = String(getPreviewBookings().length);
}

function handleFavouriteClick(event) {
  const btn = event.target.closest('[data-toggle-fav]');
  if (!btn) return;

  const propertyId = btn.dataset.toggleFav;
  const added = togglePreviewFavourite(propertyId);
  showToast(added ? 'Added to Favourites!' : 'Removed from Favourites.', added ? 'success' : 'info');

  updateCounts();
  renderExploreProperties();
  if (!tabSections.favourites.classList.contains('d-none')) {
    renderFavouritesTab();
  }
}

function initTenantDashboard() {
  const user = getPreviewUser();
  if (greetingNameEl) greetingNameEl.textContent = user.fullName || 'Tenant';

  applyUrlQueryParams();
  updateCounts();
  renderExploreProperties();

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tenantTab));
  });

  const filterInputs = [
    locationInput,
    budgetRange,
    typeSelect,
    roomSelect,
    foodSelect,
    genderSelect,
    availableOnlyToggle,
    sortSelect,
    ...facilityCheckboxes,
  ];

  filterInputs.forEach((el) => {
    el?.addEventListener('input', renderExploreProperties);
    el?.addEventListener('change', renderExploreProperties);
  });

  clearFiltersBtn?.addEventListener('click', () => {
    if (locationInput) locationInput.value = '';
    if (budgetRange) budgetRange.value = '20000';
    if (typeSelect) typeSelect.value = 'all';
    if (roomSelect) roomSelect.value = 'all';
    if (foodSelect) foodSelect.value = 'all';
    if (genderSelect) genderSelect.value = 'all';
    if (availableOnlyToggle) availableOnlyToggle.checked = false;
    if (sortSelect) sortSelect.value = 'default';
    facilityCheckboxes.forEach((cb) => {
      cb.checked = false;
    });
    renderExploreProperties();
  });

  propertiesGrid?.addEventListener('click', handleFavouriteClick);
  favouritesGrid?.addEventListener('click', handleFavouriteClick);

  logoutBtn?.addEventListener('click', () => {
    clearPreviewSession();
    showToast('Logged out successfully.', 'info');
    window.location.href = './login.html';
  });
}

document.addEventListener('DOMContentLoaded', initTenantDashboard);
