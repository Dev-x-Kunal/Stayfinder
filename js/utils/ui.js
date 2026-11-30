/**
 * StayFinder Shared UI Utilities
 * Handles toast notifications, inline alerts, loading spinners, and empty states.
 */

import { escapeHtml } from './formatters.js';

/**
 * Ensures the floating toast container exists on the current page.
 * @returns {HTMLElement}
 */
function getToastContainer() {
  let container = document.getElementById('sf-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'sf-toast-container';
    container.className = 'sf-toast-container';
    document.body.appendChild(container);
  }
  return container;
}

/**
 * Displays a temporary Bootstrap-styled toast notification in the bottom-right corner.
 * @param {string} message - Text to show to the user
 * @param {'success'|'danger'|'warning'|'info'} type - Visual style
 * @param {number} duration - Auto-dismiss time in milliseconds
 */
export function showToast(message, type = 'info', duration = 3500) {
  const container = getToastContainer();

  const iconMap = {
    success: 'bi-check-circle-fill',
    danger: 'bi-exclamation-triangle-fill',
    warning: 'bi-exclamation-circle-fill',
    info: 'bi-info-circle-fill',
  };

  const alertEl = document.createElement('div');
  alertEl.className = `alert alert-${type} shadow-sm d-flex align-items-center gap-2 mb-0 py-2 px-3`;
  alertEl.setAttribute('role', 'alert');
  alertEl.innerHTML = `
    <i class="bi ${iconMap[type] || iconMap.info}"></i>
    <span class="small fw-medium">${escapeHtml(message)}</span>
    <button type="button" class="btn-close ms-2" aria-label="Close"></button>
  `;

  alertEl.querySelector('.btn-close').addEventListener('click', () => {
    alertEl.remove();
  });

  container.appendChild(alertEl);

  setTimeout(() => {
    alertEl.remove();
  }, duration);
}

/**
 * Shows an inline Bootstrap alert inside a specific container element.
 * @param {HTMLElement|string} containerOrId
 * @param {string} message
 * @param {'success'|'danger'|'warning'|'info'} type
 */
export function showAlert(containerOrId, message, type = 'danger') {
  const container =
    typeof containerOrId === 'string'
      ? document.getElementById(containerOrId)
      : containerOrId;

  if (!container) return;

  container.innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show d-flex align-items-center gap-2" role="alert">
      <i class="bi ${type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-circle-fill'}"></i>
      <div>${escapeHtml(message)}</div>
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  `;
}

/**
 * Clears an inline alert container.
 * @param {HTMLElement|string} containerOrId
 */
export function clearAlert(containerOrId) {
  const container =
    typeof containerOrId === 'string'
      ? document.getElementById(containerOrId)
      : containerOrId;
  if (container) container.innerHTML = '';
}

/**
 * Toggles a button between normal state and loading spinner state.
 * Saves the original button text in a data attribute so it can be restored cleanly.
 * @param {HTMLButtonElement} button
 * @param {boolean} isLoading
 * @param {string} loadingText
 */
export function setButtonLoading(button, isLoading, loadingText = 'Please wait...') {
  if (!button) return;

  if (isLoading) {
    if (!button.dataset.originalHtml) {
      button.dataset.originalHtml = button.innerHTML;
    }
    button.disabled = true;
    button.innerHTML = `
      <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
      ${escapeHtml(loadingText)}
    `;
  } else {
    button.disabled = false;
    if (button.dataset.originalHtml) {
      button.innerHTML = button.dataset.originalHtml;
    }
  }
}

/**
 * Renders a reusable empty state block inside a target container.
 * @param {HTMLElement|string} containerOrId
 * @param {{ icon?: string, title: string, message: string, actionText?: string, actionHref?: string }} options
 */
export function renderEmptyState(
  containerOrId,
  { icon = 'bi-house-slash', title, message, actionText = '', actionHref = '' }
) {
  const container =
    typeof containerOrId === 'string'
      ? document.getElementById(containerOrId)
      : containerOrId;

  if (!container) return;

  const actionButton =
    actionText && actionHref
      ? `<a href="${escapeHtml(actionHref)}" class="btn btn-primary mt-3">${escapeHtml(actionText)}</a>`
      : '';

  container.innerHTML = `
    <div class="sf-empty-state">
      <i class="bi ${escapeHtml(icon)}"></i>
      <h5 class="mb-2">${escapeHtml(title)}</h5>
      <p class="text-muted mb-0 mx-auto" style="max-width: 440px;">${escapeHtml(message)}</p>
      ${actionButton}
    </div>
  `;
}
