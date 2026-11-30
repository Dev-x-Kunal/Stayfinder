/**
 * StayFinder Signup Page Script (Phase 1 UI)
 * Validates registration fields and redirects to Role Selection.
 * Note: In Phase 2, this will register users with Supabase Auth + profiles table.
 */

import {
  isNonEmpty,
  isValidEmail,
  isValidPhone,
  validatePassword,
} from '../utils/validators.js';
import { showAlert, clearAlert, setButtonLoading, showToast } from '../utils/ui.js';
import { setPreviewUser } from '../utils/phase1PreviewData.js';

const signupForm = document.getElementById('signup-form');
const nameInput = document.getElementById('signup-name');
const phoneInput = document.getElementById('signup-phone');
const emailInput = document.getElementById('signup-email');
const passwordInput = document.getElementById('signup-password');
const confirmInput = document.getElementById('signup-confirm-password');
const submitBtn = document.getElementById('signup-submit-btn');

signupForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  clearAlert('signup-alert');

  const fullName = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmInput.value;
  const selectedRoleOption =
    document.querySelector('input[name="accountRoles"]:checked')?.value || 'both';

  if (!isNonEmpty(fullName)) {
    showAlert('signup-alert', 'Please enter your full name.', 'danger');
    nameInput.focus();
    return;
  }

  if (!isValidPhone(phone)) {
    showAlert('signup-alert', 'Please enter a valid 10-digit mobile number.', 'danger');
    phoneInput.focus();
    return;
  }

  if (!isValidEmail(email)) {
    showAlert('signup-alert', 'Please enter a valid email address.', 'danger');
    emailInput.focus();
    return;
  }

  const passwordCheck = validatePassword(password);
  if (!passwordCheck.valid) {
    showAlert('signup-alert', passwordCheck.message, 'danger');
    passwordInput.focus();
    return;
  }

  if (password !== confirmPassword) {
    showAlert('signup-alert', 'Passwords do not match.', 'danger');
    confirmInput.focus();
    return;
  }

  const supportedRoles =
    selectedRoleOption === 'both' ? ['tenant', 'landlord'] : [selectedRoleOption];

  setButtonLoading(submitBtn, true, 'Creating account...');

  setTimeout(() => {
    setPreviewUser({
      fullName,
      phone,
      email,
      supportedRoles,
      activeRole: null,
    });
    showToast('Account ready! Choose your workspace role.', 'success');
    window.location.href = './role-select.html';
  }, 500);
});
