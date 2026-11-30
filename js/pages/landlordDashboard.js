/**
 * StayFinder Landlord Dashboard Script (Phase 1 UI)
 * Manages landlord stats, add/edit/delete properties, image previews,
 * availability toggles, and tenant booking request decisions.
 */

import { formatCurrency, formatDate, escapeHtml } from '../utils/formatters.js';
import { isNonEmpty, isPositiveNumber } from '../utils/validators.js';
import {
  renderEmptyState,
  showAlert,
  clearAlert,
  setButtonLoading,
  showToast,
} from '../utils/ui.js';
import {
  getPreviewUser,
  clearPreviewSession,
  getPreviewProperties,
  upsertPreviewProperty,
  deletePreviewProperty,
  getPreviewBookings,
  updatePreviewBookingStatus,
} from '../utils/phase1PreviewData.js';

const greetingNameEl = document.getElementById('landlord-greeting-name');
const statTotalProps = document.getElementById('stat-total-properties');
const statAvailableProps = document.getElementById('stat-available-properties');
const statTotalEnquiries = document.getElementById('stat-total-enquiries');
const statPendingRequests = document.getElementById('stat-pending-requests');

const propertiesContainer = document.getElementById('landlord-properties-container');
const bookingsContainer = document.getElementById('landlord-bookings-container');
const bookingFilterSelect = document.getElementById('booking-status-filter');
const logoutBtn = document.getElementById('landlord-logout-btn');

// Modal & Form Elements
const openAddBtn = document.getElementById('open-add-property-btn');
const modalEl = document.getElementById('propertyFormModal');
const modalTitle = document.getElementById('propertyModalTitle');
const propertyForm = document.getElementById('property-form');
const savePropertyBtn = document.getElementById('save-property-btn');
const imageFileInput = document.getElementById('prop-images');
const imagePreviewContainer = document.getElementById('prop-images-preview');

let propertyModalInstance = null;
let selectedImageDataUrls = [];

/**
 * Updates the 4 KPI summary cards at the top of the dashboard.
 */
function updateDashboardStats() {
  const properties = getPreviewProperties();
  const bookings = getPreviewBookings();

  const availableCount = properties.filter((p) => p.isAvailable && p.availableBeds > 0).length;
  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;

  if (statTotalProps) statTotalProps.textContent = String(properties.length);
  if (statAvailableProps) statAvailableProps.textContent = String(availableCount);
  if (statTotalEnquiries) statTotalEnquiries.textContent = String(bookings.length);
  if (statPendingRequests) statPendingRequests.textContent = String(pendingCount);
}

/**
 * Renders the landlord's property listings table.
 */
function renderLandlordProperties() {
  const properties = getPreviewProperties();
  if (!propertiesContainer) return;

  if (properties.length === 0) {
    renderEmptyState(propertiesContainer, {
      icon: 'bi-building-add',
      title: 'No properties listed yet',
      message: 'Click "Add New Property" above to publish your first PG, Mess, or Hostel.',
    });
    return;
  }

  const rowsHtml = properties
    .map((prop) => {
      const thumb = prop.images?.[0] || './assets/images/placeholder-property.svg';
      const statusBadge = prop.isAvailable
        ? '<span class="badge bg-success-subtle text-success">Available</span>'
        : '<span class="badge bg-secondary-subtle text-secondary">Unavailable</span>';

      return `
        <tr>
          <td>
            <div class="d-flex align-items-center gap-3">
              <img
                src="${escapeHtml(thumb)}"
                alt="${escapeHtml(prop.name)}"
                width="56"
                height="44"
                class="rounded object-fit-cover border"
              />
              <div>
                <div class="fw-bold">${escapeHtml(prop.name)}</div>
                <div class="small text-muted">${escapeHtml(prop.location)}</div>
              </div>
            </div>
          </td>
          <td>${escapeHtml(prop.type)} · ${escapeHtml(prop.roomType)}</td>
          <td class="fw-semibold text-primary">${formatCurrency(prop.rent)}</td>
          <td>${prop.availableBeds}</td>
          <td>${statusBadge}</td>
          <td class="text-end">
            <div class="btn-group btn-group-sm">
              <button
                type="button"
                class="btn btn-outline-secondary"
                data-toggle-avail="${escapeHtml(prop.id)}"
                title="Toggle Availability"
              >
                <i class="bi bi-toggle-${prop.isAvailable ? 'on text-success' : 'off'}"></i>
              </button>
              <button
                type="button"
                class="btn btn-outline-primary"
                data-edit-prop="${escapeHtml(prop.id)}"
                title="Edit Property"
              >
                <i class="bi bi-pencil"></i>
              </button>
              <button
                type="button"
                class="btn btn-outline-danger"
                data-delete-prop="${escapeHtml(prop.id)}"
                title="Delete Property"
              >
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  propertiesContainer.innerHTML = `
    <div class="sf-card overflow-hidden">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light">
            <tr>
              <th>Property</th>
              <th>Type</th>
              <th>Rent / Mo</th>
              <th>Beds</th>
              <th>Status</th>
              <th class="text-end">Actions</th>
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
 * Renders incoming booking & enquiry requests with Accept / Reject actions.
 */
function renderLandlordBookings() {
  const filterStatus = bookingFilterSelect?.value || 'all';
  const allBookings = getPreviewBookings();
  const filtered =
    filterStatus === 'all'
      ? allBookings
      : allBookings.filter((b) => b.status === filterStatus);

  if (!bookingsContainer) return;

  if (filtered.length === 0) {
    renderEmptyState(bookingsContainer, {
      icon: 'bi-inbox',
      title: 'No booking requests found',
      message: 'Tenant enquiries matching this filter will appear here automatically.',
    });
    return;
  }

  const rowsHtml = filtered
    .map((req) => {
      const statusClass =
        req.status === 'Accepted'
          ? 'sf-status-accepted'
          : req.status === 'Rejected'
            ? 'sf-status-rejected'
            : 'sf-status-pending';

      const actionButtons =
        req.status === 'Pending'
          ? `
            <button type="button" class="btn btn-success btn-sm" data-booking-action="Accepted" data-booking-id="${escapeHtml(req.id)}">
              <i class="bi bi-check-lg me-1"></i>Accept
            </button>
            <button type="button" class="btn btn-outline-danger btn-sm" data-booking-action="Rejected" data-booking-id="${escapeHtml(req.id)}">
              <i class="bi bi-x-lg me-1"></i>Reject
            </button>`
          : `<span class="text-muted small">Decision recorded</span>`;

      return `
        <tr>
          <td>
            <div class="fw-semibold">${escapeHtml(req.tenantName)}</div>
            <div class="small text-muted">${escapeHtml(req.tenantPhone)}</div>
            <div class="small text-muted">${escapeHtml(req.tenantEmail)}</div>
          </td>
          <td class="fw-medium">${escapeHtml(req.propertyName)}</td>
          <td>${escapeHtml(formatDate(req.moveInDate) || req.moveInDate)}</td>
          <td class="small text-muted" style="max-width: 240px;">${escapeHtml(req.message)}</td>
          <td>
            <span class="sf-status-badge ${statusClass}">${escapeHtml(req.status)}</span>
          </td>
          <td class="text-end">
            <div class="d-flex justify-content-end gap-1">
              ${actionButtons}
            </div>
          </td>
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
              <th>Tenant Details</th>
              <th>Property</th>
              <th>Move-In Date</th>
              <th>Message</th>
              <th>Status</th>
              <th class="text-end">Actions</th>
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

function renderImagePreviews(urls) {
  if (!imagePreviewContainer) return;
  imagePreviewContainer.innerHTML = urls
    .map(
      (url) => `
      <div class="sf-upload-preview-item">
        <img src="${escapeHtml(url)}" alt="Selected property preview" />
      </div>`
    )
    .join('');
}

function resetPropertyModalForm() {
  propertyForm?.reset();
  clearAlert('property-form-alert');
  document.getElementById('prop-id').value = '';
  selectedImageDataUrls = [];
  renderImagePreviews([]);
}

function openPropertyModalForEdit(property) {
  resetPropertyModalForm();
  if (modalTitle) modalTitle.textContent = 'Edit Property Details';

  document.getElementById('prop-id').value = property.id;
  document.getElementById('prop-name').value = property.name;
  document.getElementById('prop-type').value = property.type;
  document.getElementById('prop-location').value = property.location;
  document.getElementById('prop-address').value = property.address || '';
  document.getElementById('prop-rent').value = property.rent;
  document.getElementById('prop-room').value = property.roomType;
  document.getElementById('prop-beds').value = property.availableBeds;
  document.getElementById('prop-food').value = property.food;
  document.getElementById('prop-gender').value = property.gender;
  document.getElementById('prop-description').value = property.description;

  document.querySelectorAll('.prop-facility').forEach((cb) => {
    cb.checked = (property.facilities || []).includes(cb.value);
  });

  selectedImageDataUrls = [...(property.images || [])];
  renderImagePreviews(selectedImageDataUrls);
  propertyModalInstance?.show();
}

function initLandlordDashboard() {
  const user = getPreviewUser();
  if (greetingNameEl) greetingNameEl.textContent = user.fullName || 'Landlord';

  if (modalEl && window.bootstrap) {
    propertyModalInstance = new window.bootstrap.Modal(modalEl);
  }

  updateDashboardStats();
  renderLandlordProperties();
  renderLandlordBookings();

  openAddBtn?.addEventListener('click', () => {
    resetPropertyModalForm();
    if (modalTitle) modalTitle.textContent = 'Add New Property';
    propertyModalInstance?.show();
  });

  // Preview uploaded images locally using FileReader
  imageFileInput?.addEventListener('change', async (event) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    const readPromises = files.slice(0, 5).map(
      (file) =>
        new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.readAsDataURL(file);
        })
    );

    selectedImageDataUrls = await Promise.all(readPromises);
    renderImagePreviews(selectedImageDataUrls);
  });

  propertyForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    clearAlert('property-form-alert');

    const id = document.getElementById('prop-id').value;
    const name = document.getElementById('prop-name').value.trim();
    const type = document.getElementById('prop-type').value;
    const location = document.getElementById('prop-location').value.trim();
    const address = document.getElementById('prop-address').value.trim();
    const rent = Number(document.getElementById('prop-rent').value);
    const roomType = document.getElementById('prop-room').value;
    const availableBeds = Number(document.getElementById('prop-beds').value);
    const food = document.getElementById('prop-food').value;
    const gender = document.getElementById('prop-gender').value;
    const description = document.getElementById('prop-description').value.trim();
    const facilities = Array.from(document.querySelectorAll('.prop-facility:checked')).map(
      (cb) => cb.value
    );

    if (!isNonEmpty(name) || !isNonEmpty(location) || !isNonEmpty(address)) {
      showAlert('property-form-alert', 'Please fill in Property Name, Area/City, and Full Address.', 'danger');
      return;
    }

    if (!isPositiveNumber(rent)) {
      showAlert('property-form-alert', 'Monthly rent must be greater than zero.', 'danger');
      return;
    }

    if (Number.isNaN(availableBeds) || availableBeds < 0) {
      showAlert('property-form-alert', 'Available beds cannot be negative.', 'danger');
      return;
    }

    if (!isNonEmpty(description)) {
      showAlert('property-form-alert', 'Please add a short description of your property.', 'danger');
      return;
    }

    setButtonLoading(savePropertyBtn, true, 'Saving...');

    setTimeout(() => {
      upsertPreviewProperty({
        id: id || undefined,
        name,
        type,
        location,
        address,
        rent,
        roomType,
        availableBeds,
        isAvailable: availableBeds > 0,
        food,
        gender,
        facilities,
        description,
        images: selectedImageDataUrls.length
          ? selectedImageDataUrls
          : ['./assets/images/placeholder-property.svg'],
      });

      setButtonLoading(savePropertyBtn, false);
      propertyModalInstance?.hide();
      updateDashboardStats();
      renderLandlordProperties();
      showToast(id ? 'Property updated!' : 'New property published!', 'success');
    }, 350);
  });

  propertiesContainer?.addEventListener('click', (event) => {
    const toggleBtn = event.target.closest('[data-toggle-avail]');
    if (toggleBtn) {
      const propId = toggleBtn.dataset.toggleAvail;
      const target = getPreviewProperties().find((p) => p.id === propId);
      if (target) {
        upsertPreviewProperty({ ...target, isAvailable: !target.isAvailable });
        updateDashboardStats();
        renderLandlordProperties();
        showToast('Property availability updated.', 'info');
      }
      return;
    }

    const editBtn = event.target.closest('[data-edit-prop]');
    if (editBtn) {
      const propId = editBtn.dataset.editProp;
      const target = getPreviewProperties().find((p) => p.id === propId);
      if (target) openPropertyModalForEdit(target);
      return;
    }

    const deleteBtn = event.target.closest('[data-delete-prop]');
    if (deleteBtn) {
      const propId = deleteBtn.dataset.deleteProp;
      if (window.confirm('Are you sure you want to delete this property listing?')) {
        deletePreviewProperty(propId);
        updateDashboardStats();
        renderLandlordProperties();
        renderLandlordBookings();
        showToast('Property removed.', 'warning');
      }
    }
  });

  bookingsContainer?.addEventListener('click', (event) => {
    const actionBtn = event.target.closest('[data-booking-action]');
    if (!actionBtn) return;

    const bookingId = actionBtn.dataset.bookingId;
    const status = actionBtn.dataset.bookingAction;
    updatePreviewBookingStatus(bookingId, status);
    updateDashboardStats();
    renderLandlordBookings();
    showToast(`Booking request marked as ${status}.`, status === 'Accepted' ? 'success' : 'info');
  });

  bookingFilterSelect?.addEventListener('change', renderLandlordBookings);

  logoutBtn?.addEventListener('click', () => {
    clearPreviewSession();
    showToast('Logged out successfully.', 'info');
    window.location.href = './login.html';
  });
}

document.addEventListener('DOMContentLoaded', initLandlordDashboard);
