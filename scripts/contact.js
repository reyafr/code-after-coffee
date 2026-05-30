/**
 * contact.js — Contact section renderer, form validation, and form submission
 *
 * This file contains:
 *  - renderContactSection(contactConfig): renders the contact info column HTML string
 *  - validateForm(formData): validates contact form fields
 *  - initContactForm(): attaches submit handler and inline error clearing to #contact-form
 */

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------

/**
 * Escapes HTML special characters to prevent XSS in rendered strings.
 *
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ---------------------------------------------------------------------------
// Contact Section Renderer (Requirements 5.3, 5.4, 5.5)
// ---------------------------------------------------------------------------

/**
 * @typedef {Object} ContactConfig
 * @property {string|null|undefined} githubUrl   - GitHub profile URL, or null/undefined if absent
 * @property {string|null|undefined} linkedinUrl - LinkedIn profile URL, or null/undefined if absent
 * @property {string|null|undefined} twitterUrl  - Twitter/X profile URL, or null/undefined if absent
 * @property {string|null|undefined} email       - Email address (always shown as plain text fallback)
 */

/**
 * Renders the contact info column as an HTML string.
 *
 * Rules:
 * - Social media links (GitHub, LinkedIn, Twitter) are rendered ONLY if the
 *   corresponding URL is non-null AND non-empty string (Requirements 5.3, 5.4, 5.5)
 * - All external links use target="_blank" rel="noopener noreferrer"
 * - Email is always shown as plain text (fallback, no JavaScript required)
 *
 * @param {ContactConfig} contactConfig
 * @returns {string} HTML string for the contact info column
 */
export function renderContactSection(contactConfig) {
  const { githubUrl, linkedinUrl, twitterUrl, email } = contactConfig || {};

  /**
   * Returns true if a URL value is non-null and non-empty string.
   * @param {*} url
   * @returns {boolean}
   */
  const isValidUrl = (url) => typeof url === 'string' && url.trim().length > 0;

  const githubLink = isValidUrl(githubUrl)
    ? `<a href="${escapeHtml(githubUrl)}" class="contact-info__link contact-info__link--github"
         target="_blank" rel="noopener noreferrer"
         aria-label="GitHub profile">
        <span class="contact-info__link-icon" aria-hidden="true">🐙</span>
        <span class="contact-info__link-text">${escapeHtml(githubUrl)}</span>
      </a>`
    : '';

  const linkedinLink = isValidUrl(linkedinUrl)
    ? `<a href="${escapeHtml(linkedinUrl)}" class="contact-info__link contact-info__link--linkedin"
         target="_blank" rel="noopener noreferrer"
         aria-label="LinkedIn profile">
        <span class="contact-info__link-icon" aria-hidden="true">💼</span>
        <span class="contact-info__link-text">${escapeHtml(linkedinUrl)}</span>
      </a>`
    : '';

  const twitterLink = isValidUrl(twitterUrl)
    ? `<a href="${escapeHtml(twitterUrl)}" class="contact-info__link contact-info__link--twitter"
         target="_blank" rel="noopener noreferrer"
         aria-label="Twitter/X profile">
        <span class="contact-info__link-icon" aria-hidden="true">🐦</span>
        <span class="contact-info__link-text">${escapeHtml(twitterUrl)}</span>
      </a>`
    : '';

  const socialLinks = [githubLink, linkedinLink, twitterLink]
    .filter(Boolean)
    .join('\n      ');

  const emailDisplay = isValidUrl(email)
    ? `<p class="contact-info__email">
        <span class="contact-info__email-icon" aria-hidden="true">📧</span>
        <span class="contact-info__email-text">${escapeHtml(email)}</span>
      </p>`
    : '';

  return `<div class="contact-info">
  <h3 class="contact-info__heading">Get in Touch</h3>
  ${emailDisplay}
  ${socialLinks ? `<div class="contact-info__social">
    ${socialLinks}
  </div>` : ''}
</div>`.trim();
}

// ---------------------------------------------------------------------------
// Form Validation (Requirements 5.1, 5.2)
// ---------------------------------------------------------------------------

/**
 * @typedef {Object} ContactFormData
 * @property {string} name    - Sender's name (min 2 non-whitespace chars)
 * @property {string} email   - Sender's email (valid email format)
 * @property {string} message - Message body (min 10 chars)
 */

/**
 * @typedef {Object} ValidationResult
 * @property {boolean} isValid - True if all fields pass validation
 * @property {{ name: string|null, email: string|null, message: string|null }} errors
 *   Per-field error messages, or null if the field is valid
 */

/**
 * Validates contact form data.
 *
 * Rules:
 * - name: must have at least 2 non-whitespace characters (Requirements 5.1)
 * - email: must match a valid email format (Requirements 5.2)
 * - message: must be at least 10 characters total (Requirements 5.1)
 *
 * @param {ContactFormData} formData
 * @returns {ValidationResult}
 */
export function validateForm(formData) {
  const { name = '', email = '', message = '' } = formData || {};

  const errors = {
    name: null,
    email: null,
    message: null,
  };

  // Validate name: min 2 non-whitespace characters
  if (String(name).trim().replace(/\s+/g, '').length < 2) {
    errors.name = 'Name must be at least 2 characters';
  }

  // Validate email: must match valid email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(String(email))) {
    errors.email = 'Please enter a valid email address';
  }

  // Validate message: min 10 characters total
  if (String(message).length < 10) {
    errors.message = 'Message must be at least 10 characters';
  }

  const isValid = errors.name === null && errors.email === null && errors.message === null;

  return { isValid, errors };
}

// ---------------------------------------------------------------------------
// Form Submission Handler (Requirements 5.1, 5.2)
// ---------------------------------------------------------------------------

/**
 * The Formspree endpoint to POST form data to.
 * Replace with a real endpoint (e.g. https://formspree.io/f/YOUR_ID) when available.
 * When null or empty, the handler falls back to a mailto: link.
 *
 * @type {string|null}
 */
const FORMSPREE_ENDPOINT = null; // set to your Formspree URL to enable

/** Fallback email address used when no Formspree endpoint is configured. */
const FALLBACK_EMAIL = 'hello@example.com';

/**
 * Displays an inline error message inside the given span element.
 *
 * @param {HTMLElement} span - The error span (e.g. #name-error)
 * @param {string|null} message - Error text, or null to clear
 */
function setFieldError(span, message) {
  if (!span) return;
  span.textContent = message || '';
}

/**
 * Clears all inline field error spans.
 *
 * @param {HTMLElement} nameError
 * @param {HTMLElement} emailError
 * @param {HTMLElement} messageError
 */
function clearAllErrors(nameError, emailError, messageError) {
  setFieldError(nameError, null);
  setFieldError(emailError, null);
  setFieldError(messageError, null);
}

/**
 * Shows a message in the #form-status banner.
 *
 * @param {HTMLElement} statusEl - The #form-status element
 * @param {string} message - Text to display
 * @param {'success'|'error'} type - Controls the CSS modifier class
 */
function showFormStatus(statusEl, message, type) {
  if (!statusEl) return;
  statusEl.textContent = message;
  statusEl.className = `form-status form-status--${type}`;
  statusEl.removeAttribute('hidden');
}

/**
 * Hides the #form-status banner.
 *
 * @param {HTMLElement} statusEl
 */
function hideFormStatus(statusEl) {
  if (!statusEl) return;
  statusEl.textContent = '';
  statusEl.setAttribute('hidden', '');
}

/**
 * Initialises the contact form:
 *  - Listens for `submit` on `#contact-form`
 *  - Runs client-side validation; shows inline errors on failure
 *  - On valid data: submits to Formspree (if configured) or opens a mailto: link
 *  - Shows success / error feedback in `#form-status`
 *  - Clears per-field error spans when the user starts typing
 *
 * @returns {void}
 */
export function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return; // guard: form not present in DOM

  const nameInput    = document.getElementById('contact-name');
  const emailInput   = document.getElementById('contact-email');
  const messageInput = document.getElementById('contact-message');
  const submitBtn    = form.querySelector('[type="submit"]');
  const statusEl     = document.getElementById('form-status');

  const nameError    = document.getElementById('name-error');
  const emailError   = document.getElementById('email-error');
  const messageError = document.getElementById('message-error');

  // ── Clear per-field error when the user starts typing ──────────────────
  if (nameInput)    nameInput.addEventListener('input',    () => setFieldError(nameError,    null));
  if (emailInput)   emailInput.addEventListener('input',   () => setFieldError(emailError,   null));
  if (messageInput) messageInput.addEventListener('input', () => setFieldError(messageError, null));

  // ── Submit handler ──────────────────────────────────────────────────────
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    hideFormStatus(statusEl);

    // Collect field values
    const formData = {
      name:    nameInput    ? nameInput.value    : '',
      email:   emailInput   ? emailInput.value   : '',
      message: messageInput ? messageInput.value : '',
    };

    // Client-side validation
    const { isValid, errors } = validateForm(formData);

    if (!isValid) {
      // Show inline errors
      setFieldError(nameError,    errors.name);
      setFieldError(emailError,   errors.email);
      setFieldError(messageError, errors.message);

      // Focus the first invalid field
      if (errors.name    && nameInput)    { nameInput.focus();    return; }
      if (errors.email   && emailInput)   { emailInput.focus();   return; }
      if (errors.message && messageInput) { messageInput.focus(); return; }
      return;
    }

    // Clear any stale errors before submitting
    clearAllErrors(nameError, emailError, messageError);

    // ── Loading state ─────────────────────────────────────────────────────
    const originalBtnText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
    }

    try {
      if (FORMSPREE_ENDPOINT) {
        // ── Formspree submission ────────────────────────────────────────
        const response = await fetch(FORMSPREE_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(formData),
        });

        if (!response.ok) {
          throw new Error(`Server responded with status ${response.status}`);
        }

        showFormStatus(statusEl, 'Message sent! I\'ll get back to you soon.', 'success');
        form.reset();
      } else {
        // ── mailto: fallback ────────────────────────────────────────────
        const subject = encodeURIComponent(`Portfolio contact from ${formData.name}`);
        const body    = encodeURIComponent(
          `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`
        );
        window.location.href = `mailto:${FALLBACK_EMAIL}?subject=${subject}&body=${body}`;

        showFormStatus(
          statusEl,
          'Your email client should open now. If it didn\'t, please email ' + FALLBACK_EMAIL + ' directly.',
          'success'
        );
        form.reset();
      }
    } catch (err) {
      // ── Network / server error ──────────────────────────────────────────
      showFormStatus(
        statusEl,
        `Something went wrong. Please try again or email ${FALLBACK_EMAIL} directly.`,
        'error'
      );
    } finally {
      // Restore submit button
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });
}

// ---------------------------------------------------------------------------
// Auto-init when loaded as a regular script (not during tests)
// ---------------------------------------------------------------------------

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initContactForm);
  } else {
    initContactForm();
  }
}
