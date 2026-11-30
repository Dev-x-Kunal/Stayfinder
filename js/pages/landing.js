/**
 * StayFinder Landing Page Script (Phase 1 Preview)
 * Handles hero search filtering, category quick-tabs, and sample preview cards.
 * Note: In Phase 4, these preview listings will load directly from Supabase PostgreSQL.
 */

import { formatCurrency, escapeHtml, getFacilityIcon } from '../utils/formatters.js';
import { renderEmptyState, showToast } from '../utils/ui.js';
import {
  getPreviewProperties,
  getPreviewFavourites,
  togglePreviewFavourite,
} from '../utils/phase1PreviewData.js';

const listingsContainer = document.getElementById('featured-listings-grid');
const searchForm = document.getElementById('hero-search-form');
const locationInput = document.getElementById('hero-location');
const typeSelect = document.getElementById('hero-type');
const budgetSelect = document.getElementById('hero-budget');
const resetSearchBtn = document.getElementById('reset-preview-btn');
const filterChips = document.querySelectorAll('[data-filter-type]');

/**
 * Builds HTML for a single property preview card.
 * @param {object} item
 * @param {string[]} favIds
 * @returns {string}
 */
function createPropertyCardHtml(item, favIds) {
  const isFav = favIds.includes(item.id);
  const coverImage = item.images?.[0] || './assets/images/placeholder-property.svg';

  const facilityPills = (item.facilities || [])
    .slice(0, 4)
    .map(
      (facility) => `
      <span class="sf-facility-pill">
        <i class="bi ${getFacilityIcon(facility)}"></i>
        ${escapeHtml(facility)}
      </span>`
    )
    .join('');

  return `
    <div class="col-md-6 col-lg-4">
      <article class="sf-property-card">
        <div class="sf-property-img-wrap">
          <img src="${escapeHtml(coverImage)}" alt="${escapeHtml(item.name)}" />
          <span class="sf-property-type-badge">${escapeHtml(item.type)} · ${escapeHtml(item.gender)}</span>
          <button
            type="button"
            class="sf-fav-btn ${isFav ? 'active' : ''}"
            data-preview-fav="${escapeHtml(item.id)}"
            title="${isFav ? 'Remove from favourites' : 'Save to favourites'}"
            aria-label="Save ${escapeHtml(item.name)} to favourites"
          >
            <i class="bi ${isFav ? 'bi-heart-fill' : 'bi-heart'}"></i>
          </button>
        </div>

        <div class="p-4 d-flex flex-column flex-grow-1">
          <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
            <div>
              <h5 class="mb-1 fs-6 fw-bold">${escapeHtml(item.name)}</h5>
              <p class="text-muted small mb-0">
                <i class="bi bi-geo-alt-fill text-primary me-1"></i>${escapeHtml(item.location)}
              </p>
            </div>
            <span class="badge bg-success-subtle text-success border border-success-subtle">
              ${item.availableBeds} beds left
            </span>
          </div>

          <div class="d-flex flex-wrap gap-2 my-3">
            ${facilityPills}
          </div>

          <div class="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
            <div>
              <span class="fs-5 fw-bold text-primary">${formatCurrency(item.rent)}</span>
              <span class="text-muted small">/month</span>
              <div class="text-muted" style="font-size: 0.78rem;">
                ${escapeHtml(item.roomType)} · ${escapeHtml(item.food)}
              </div>
            </div>
            <a
              href="./property-details.html?id=${encodeURIComponent(item.id)}"
              class="btn btn-outline-primary btn-sm"
            >
              View Details
            </a>
          </div>
        </div>
      </article>
    </div>
  `;
}

/**
 * Renders filtered preview cards or an empty state if nothing matches.
 * @param {Array} items
 */
function renderPreviewListings(items) {
  if (!listingsContainer) return;

  if (items.length === 0) {
    renderEmptyState(listingsContainer, {
      icon: 'bi-search',
      title: 'No matching stays found',
      message: 'Try clearing your filters or browse the full Tenant Search Dashboard.',
      actionText: 'Open All Listings',
      actionHref: './tenant-dashboard.html',
    });
    return;
  }

  const favIds = getPreviewFavourites();
  listingsContainer.innerHTML = items
    .slice(0, 3)
    .map((item) => createPropertyCardHtml(item, favIds))
    .join('');
}

/**
 * Filters available properties using the current form values.
 */
function applyPreviewFilters() {
  const query = (locationInput?.value || '').trim().toLowerCase();
  const type = typeSelect?.value || 'all';
  const maxBudget = Number(budgetSelect?.value || 0);

  const filtered = getPreviewProperties().filter((item) => {
    const matchesQuery =
      !query ||
      item.location.toLowerCase().includes(query) ||
      item.name.toLowerCase().includes(query);
    const matchesType = type === 'all' || item.type.toLowerCase() === type.toLowerCase();
    const matchesBudget = !maxBudget || Number(item.rent) <= maxBudget;

    return matchesQuery && matchesType && matchesBudget;
  });

  renderPreviewListings(filtered);
}

/**
 * Initializes event listeners for the landing page.
 */
function initLandingPage() {
  renderPreviewListings(getPreviewProperties());

  searchForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    applyPreviewFilters();
    document.getElementById('featured-stays')?.scrollIntoView({ behavior: 'smooth' });
  });

  resetSearchBtn?.addEventListener('click', () => {
    if (locationInput) locationInput.value = '';
    if (typeSelect) typeSelect.value = 'all';
    if (budgetSelect) budgetSelect.value = '';
    filterChips.forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.filterType === 'all');
    });
    renderPreviewListings(getPreviewProperties());
  });

  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const selectedType = chip.dataset.filterType || 'all';
      filterChips.forEach((btn) => btn.classList.remove('active'));
      chip.classList.add('active');
      if (typeSelect) typeSelect.value = selectedType;
      applyPreviewFilters();
    });
  });

  listingsContainer?.addEventListener('click', (event) => {
    const favBtn = event.target.closest('[data-preview-fav]');
    if (!favBtn) return;

    const propertyId = favBtn.dataset.previewFav;
    const added = togglePreviewFavourite(propertyId);
    showToast(added ? 'Saved to favourites!' : 'Removed from favourites.', added ? 'success' : 'info');
    applyPreviewFilters();
  });
}

document.addEventListener('DOMContentLoaded', initLandingPage);
