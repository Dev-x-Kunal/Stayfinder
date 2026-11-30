/**
 * StayFinder Role Selection Script (Phase 1 UI)
 * Displays the user's supported roles and routes to Tenant or Landlord dashboard.
 */

import { getPreviewUser, setPreviewUser, clearPreviewSession } from '../utils/phase1PreviewData.js';
import { showToast } from '../utils/ui.js';

const userNameEl = document.getElementById('role-user-name');
const userEmailEl = document.getElementById('role-user-email');
const tenantBtn = document.getElementById('select-tenant-btn');
const landlordBtn = document.getElementById('select-landlord-btn');
const logoutBtn = document.getElementById('role-logout-btn');
const tenantBadge = document.getElementById('tenant-role-badge');
const landlordBadge = document.getElementById('landlord-role-badge');

function initRoleSelect() {
  const user = getPreviewUser();
  if (userNameEl) userNameEl.textContent = user.fullName || 'User';
  if (userEmailEl) userEmailEl.textContent = user.email || '';

  const roles = user.supportedRoles || ['tenant', 'landlord'];

  if (!roles.includes('tenant') && tenantBadge) {
    tenantBadge.textContent = 'Click to Enable';
    tenantBadge.className = 'badge bg-secondary-subtle text-secondary';
  }
  if (!roles.includes('landlord') && landlordBadge) {
    landlordBadge.textContent = 'Click to Enable';
    landlordBadge.className = 'badge bg-secondary-subtle text-secondary';
  }

  tenantBtn?.addEventListener('click', () => {
    const updatedRoles = Array.from(new Set([...roles, 'tenant']));
    setPreviewUser({ supportedRoles: updatedRoles, activeRole: 'tenant' });
    window.location.href = './tenant-dashboard.html';
  });

  landlordBtn?.addEventListener('click', () => {
    const updatedRoles = Array.from(new Set([...roles, 'landlord']));
    setPreviewUser({ supportedRoles: updatedRoles, activeRole: 'landlord' });
    window.location.href = './landlord-dashboard.html';
  });

  logoutBtn?.addEventListener('click', () => {
    clearPreviewSession();
    showToast('Logged out successfully.', 'info');
    window.location.href = './login.html';
  });
}

document.addEventListener('DOMContentLoaded', initRoleSelect);
