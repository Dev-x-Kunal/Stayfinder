/**
 * StayFinder Property Details Page Script (Phase 1 UI)
 * Loads property details by ?id=..., handles image gallery, privacy-aware
 * landlord contact rules, favourites toggle, and booking enquiry submission.
 */

import { formatCurrency, escapeHtml, getFacilityIcon } from '../utils/formatters.js';
import { isValidPhone } from '../utils/validators.js';
import {
  renderEmptyState,
  showAlert,
  clearAlert,
  setButtonLoading,
  showToast,
} from '../utils/ui.js';
import {
  getPreviewProperties,
  getPreviewPropertyById,
  getPreviewFavourites,
  togglePreviewFavourite,
  getPreviewBookings,
  addPreviewBooking,
  getPreviewUser,
} from '../utils/phase1PreviewData.js';

const rootEl = document.getElementById('property-details-root');

function maskContact(value = '') {
  if (!value) return 'Hidden';
  if (value.includes('@')) {
    const [local, domain] = value.split('@');
    return `${local.slice(0, 2)}***@${domain}`;
  }
  return `${value.slice(0, 6)}*****${value.slice(-2)}`;
}

function renderPropertyDetails() {
  if (!rootEl) return;

  const params = new URLSearchParams(window.location.search);
  const propertyId = params.get('id');

  // Fallback to first preview property if visited directly without ?id=
  const property = propertyId
    ? getPreviewPropertyById(propertyId)
    : getPreviewProperties()[0];

  if (!property) {
    renderEmptyState(rootEl, {
      icon: 'bi-house-exclamation',
      title: 'Property not found',
      message: 'This listing may have been removed or the link is invalid.',
      actionText: 'Browse All Properties',
      actionHref: './tenant-dashboard.html',
    });
    return;
  }

  const images = property.images?.length
    ? property.images
    : ['./assets/images/placeholder-property.svg'];
  const isFav = getPreviewFavourites().includes(property.id);
  const existingRequest = getPreviewBookings().find((b) => b.propertyId === property.id);
  const canRevealContact = Boolean(existingRequest);
  const currentUser = getPreviewUser();

  const thumbnailsHtml =
    images.length > 1
      ? `<div class="d-flex flex-wrap gap-2 mt-2">
          ${images
            .map(
              (src, idx) => `
            <img
              src="${escapeHtml(src)}"
              alt="Thumbnail ${idx + 1}"
              class="sf-gallery-thumb ${idx === 0 ? 'active' : ''}"
              data-thumb-src="${escapeHtml(src)}"
            />`
            )
            .join('')}
        </div>`
      : '';

  const facilitiesHtml = (property.facilities || [])
    .map(
      (fac) => `
      <div class="col-6 col-sm-4">
        <div class="p-2 px-3 bg-light rounded border d-flex align-items-center gap-2 small fw-medium">
          <i class="bi ${getFacilityIcon(fac)} text-primary"></i>
          <span>${escapeHtml(fac)}</span>
        </div>
      </div>`
    )
    .join('');

  const contactCardContent = canRevealContact
    ? `
      <p class="small mb-1"><i class="bi bi-person me-2 text-primary"></i><strong>${escapeHtml(property.landlordName)}</strong></p>
      <p class="small mb-1"><i class="bi bi-telephone me-2 text-primary"></i>${escapeHtml(property.landlordPhone)}</p>
      <p class="small mb-0"><i class="bi bi-envelope me-2 text-primary"></i>${escapeHtml(property.landlordEmail)}</p>
      <div class="alert alert-success py-2 px-3 small mt-3 mb-0">
        <i class="bi bi-unlock me-1"></i>Contact unlocked (Enquiry status: <strong>${escapeHtml(existingRequest.status)}</strong>).
      </div>`
    : `
      <p class="small mb-1"><i class="bi bi-person me-2 text-primary"></i><strong>${escapeHtml(property.landlordName)}</strong></p>
      <p class="small text-muted mb-1"><i class="bi bi-telephone me-2"></i>${escapeHtml(maskContact(property.landlordPhone))}</p>
      <p class="small text-muted mb-0"><i class="bi bi-envelope me-2"></i>${escapeHtml(maskContact(property.landlordEmail))}</p>
      <div class="alert alert-light border py-2 px-3 small mt-3 mb-0 text-muted">
        <i class="bi bi-shield-lock me-1 text-primary"></i>For privacy, full phone &amp; email unlock after you send a booking enquiry.
      </div>`;

  rootEl.innerHTML = `
    <div class="row g-4">
      <!-- Left Column: Gallery & Details -->
      <div class="col-lg-8">
        <div class="sf-card p-3 p-md-4 mb-4">
          <img
            id="details-main-image"
            src="${escapeHtml(images[0])}"
            alt="${escapeHtml(property.name)}"
            class="sf-gallery-main"
          />
          ${thumbnailsHtml}

          <div class="d-flex flex-wrap justify-content-between align-items-start gap-3 mt-4">
            <div>
              <div class="d-flex flex-wrap gap-2 mb-2">
                <span class="badge bg-primary">${escapeHtml(property.type)}</span>
                <span class="badge bg-secondary-subtle text-secondary">${escapeHtml(property.gender)}</span>
                <span class="badge ${property.isAvailable && property.availableBeds > 0 ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}">
                  ${property.isAvailable && property.availableBeds > 0 ? `${property.availableBeds} Beds Available` : 'Currently Full'}
                </span>
              </div>
              <h1 class="h2 mb-1">${escapeHtml(property.name)}</h1>
              <p class="text-muted mb-0">
                <i class="bi bi-geo-alt-fill text-primary me-1"></i>${escapeHtml(property.address || property.location)}
              </p>
            </div>

            <button type="button" id="details-fav-btn" class="btn ${isFav ? 'btn-danger' : 'btn-outline-danger'}">
              <i class="bi ${isFav ? 'bi-heart-fill' : 'bi-heart'} me-1"></i>
              ${isFav ? 'Saved' : 'Save Favourite'}
            </button>
          </div>

          <hr class="my-4" />

          <!-- Key Specifications -->
          <div class="row g-3 mb-4">
            <div class="col-6 col-md-3">
              <div class="p-3 rounded bg-light border text-center">
                <div class="small text-muted">Monthly Rent</div>
                <div class="fw-bold text-primary fs-5">${formatCurrency(property.rent)}</div>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-3 rounded bg-light border text-center">
                <div class="small text-muted">Room Type</div>
                <div class="fw-bold">${escapeHtml(property.roomType)}</div>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-3 rounded bg-light border text-center">
                <div class="small text-muted">Food Plan</div>
                <div class="fw-bold">${escapeHtml(property.food)}</div>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-3 rounded bg-light border text-center">
                <div class="small text-muted">Beds Left</div>
                <div class="fw-bold">${property.availableBeds}</div>
              </div>
            </div>
          </div>

          <h2 class="h5 mb-2">About This Property</h2>
          <p class="text-muted mb-4">${escapeHtml(property.description)}</p>

          <h2 class="h5 mb-3">Amenities &amp; Facilities</h2>
          <div class="row g-2">
            ${facilitiesHtml}
          </div>
        </div>
      </div>

      <!-- Right Column: Landlord Contact + Booking Enquiry Form -->
      <div class="col-lg-4">
        <div class="sf-card p-4 mb-4">
          <h3 class="h6 fw-bold mb-3">
            <i class="bi bi-person-lines-fill text-primary me-2"></i>Landlord Contact
          </h3>
          ${contactCardContent}
        </div>

        <div class="sf-card p-4">
          <h3 class="h5 mb-1">Send Booking Enquiry</h3>
          <p class="text-muted small mb-3">Ask about room availability or request a visit.</p>

          <div id="enquiry-alert"></div>

          <form id="booking-enquiry-form" novalidate>
            <div class="mb-3">
              <label for="enquiry-movein" class="form-label small fw-semibold">Preferred Move-In Date</label>
              <input type="date" id="enquiry-movein" class="form-control" required />
            </div>

            <div class="mb-3">
              <label for="enquiry-phone" class="form-label small fw-semibold">Your Contact Phone</label>
              <input
                type="tel"
                id="enquiry-phone"
                class="form-control"
                value="${escapeHtml(currentUser.phone || '')}"
                placeholder="10-digit mobile number"
                required
              />
            </div>

            <div class="mb-3">
              <label for="enquiry-message" class="form-label small fw-semibold">Message to Landlord</label>
              <textarea
                id="enquiry-message"
                class="form-control"
                rows="3"
                placeholder="Hi, I am interested in this stay. Please share visit timings..."
                required
              ></textarea>
            </div>

            <div class="d-grid">
              <button
                type="submit"
                id="enquiry-submit-btn"
                class="btn btn-primary"
                ${!property.isAvailable || property.availableBeds <= 0 ? 'disabled' : ''}
              >
                <i class="bi bi-send me-1"></i>
                ${property.isAvailable && property.availableBeds > 0 ? 'Send Enquiry Request' : 'Currently Full'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  // Gallery thumbnail switching
  const mainImg = document.getElementById('details-main-image');
  rootEl.querySelectorAll('[data-thumb-src]').forEach((thumb) => {
    thumb.addEventListener('click', () => {
      if (mainImg) mainImg.src = thumb.dataset.thumbSrc;
      rootEl.querySelectorAll('[data-thumb-src]').forEach((t) => t.classList.remove('active'));
      thumb.classList.add('active');
    });
  });

  // Favourite button
  document.getElementById('details-fav-btn')?.addEventListener('click', () => {
    const added = togglePreviewFavourite(property.id);
    showToast(added ? 'Saved to favourites!' : 'Removed from favourites.', added ? 'success' : 'info');
    renderPropertyDetails();
  });

  // Booking enquiry submission
  const enquiryForm = document.getElementById('booking-enquiry-form');
  enquiryForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    clearAlert('enquiry-alert');

    const moveInDate = document.getElementById('enquiry-movein').value;
    const phone = document.getElementById('enquiry-phone').value.trim();
    const message = document.getElementById('enquiry-message').value.trim();
    const submitBtn = document.getElementById('enquiry-submit-btn');

    if (!moveInDate) {
      showAlert('enquiry-alert', 'Please select your preferred move-in date.', 'danger');
      return;
    }
    if (!isValidPhone(phone)) {
      showAlert('enquiry-alert', 'Please enter a valid 10-digit mobile number.', 'danger');
      return;
    }
    if (!message) {
      showAlert('enquiry-alert', 'Please enter a short message for the landlord.', 'danger');
      return;
    }

    setButtonLoading(submitBtn, true, 'Sending...');

    setTimeout(() => {
      addPreviewBooking({
        propertyId: property.id,
        propertyName: property.name,
        tenantPhone: phone,
        moveInDate,
        message,
      });
      showToast('Booking enquiry sent! Landlord contact unlocked.', 'success');
      renderPropertyDetails();
    }, 450);
  });
}

document.addEventListener('DOMContentLoaded', renderPropertyDetails);
