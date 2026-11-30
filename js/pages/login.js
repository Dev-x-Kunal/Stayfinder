/**
 * StayFinder Login Page Script (Phase 1 UI)
 * Validates inputs and navigates to Role Selection.
 * Note: In Phase 2, this will call Supabase Auth signInWithPassword().
 */

import { isValidEmail, validatePassword } from '../utils/validators.js';
import { showAlert, clearAlert, setButtonLoading, showToast } from '../utils/ui.js';
import { setPreviewUser } from '../utils/phase1PreviewData.js';

const loginForm = document.getElementById('login-form');
const emailInput = document.getElementById('login-email');
const passwordInput = document.getElementById('login-password');
const togglePasswordBtn = document.getElementById('toggle-login-password');
const submitBtn = document.getElementById('login-submit-btn');

togglePasswordBtn?.addEventListener('click', () => {
  const isPassword = passwordInput.type === 'password';
  passwordInput.type = isPassword ? 'text' : 'password';
  togglePasswordBtn.innerHTML = isPassword
    ? '<i class="bi bi-eye-slash"></i>'
    : '<i class="bi bi-eye"></i>';
});

loginForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  clearAlert('login-alert');

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!isValidEmail(email)) {
    showAlert('login-alert', 'Please enter a valid email address.', 'danger');
    emailInput.focus();
    return;
  }

  const passwordCheck = validatePassword(password);
  if (!passwordCheck.valid) {
    showAlert('login-alert', passwordCheck.message, 'danger');
    passwordInput.focus();
    return;
  }

  setButtonLoading(submitBtn, true, 'Signing in...');

  // Phase 1 UI preview flow (replaced with Supabase Auth in Phase 2)
  setTimeout(() => {
    const displayName = email.split('@')[0].replace(/[._-]/g, ' ');
    setPreviewUser({
      email,
      fullName: displayName.charAt(0).toUpperCase() + displayName.slice(1),
      supportedRoles: ['tenant', 'landlord'],
    });
    showToast('Signed in (Phase 1 UI Preview). Choose your role!', 'success');
    window.location.href = './role-select.html';
  }, 450);
});
