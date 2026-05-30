/**
 * main.js — Portfolio data, navigation state, and core utilities
 *
 * This file contains:
 *  - projects: sample project data array (Requirements 4.1)
 *  - navState: navigation state object (used by NavigationController)
 *  - NavigationController: scroll spy, smooth scroll, mobile menu
 *  - renderProjectCard(project): renders a single project card HTML string
 *  - getLayoutForWidth(width): returns responsive breakpoint label
 *  - calculateContrastRatio(textColor, bgColor): WCAG contrast ratio
 */

// ---------------------------------------------------------------------------
// Project Data (Requirements 4.1 – 4.6)
// ---------------------------------------------------------------------------

/**
 * @typedef {Object} Project
 * @property {string}   id           - Unique identifier
 * @property {string}   name         - Display name
 * @property {string}   description  - Brief description
 * @property {string[]} technologies - List of technologies used
 * @property {string|null} demoUrl   - Live demo URL, or null if unavailable
 * @property {string|null} repoUrl   - Source code URL, or null if unavailable
 * @property {string|null} imageUrl  - Preview image path, or null for placeholder
 */

/** @type {Project[]} */
export const projects = [
  {
    id: 'project-1',
    name: 'Coffee Shop Analytics',
    description:
      'ML model untuk prediksi penjualan kopi berdasarkan cuaca, hari, dan tren historis. ' +
      'Karena data kopi itu serius, tapi tetap harus sambil ngopi.',
    technologies: ['Python', 'PyTorch', 'FastAPI', 'Streamlit', 'Pandas'],
    demoUrl: 'https://coffee-analytics-demo.herokuapp.com',
    repoUrl: 'https://github.com/affandyyy/coffee-shop-analytics',
    imageUrl: 'assets/images/project-1.webp',
  },
  {
    id: 'project-2',
    name: 'Crypto Mood Tracker',
    description:
      'Sentiment analysis untuk crypto market menggunakan Twitter data dan news. ' +
      'Karena FOMO dan FUD itu real, tapi data lebih reliable.',
    technologies: ['Python', 'NLTK', 'React', 'D3.js', 'WebSocket'],
    demoUrl: 'https://crypto-mood-tracker.netlify.app',
    repoUrl: 'https://github.com/affandyyy/crypto-mood-tracker',
    imageUrl: 'assets/images/project-2.webp',
  },
  {
    id: 'project-3',
    name: 'Code Review Assistant',
    description:
      'AI assistant untuk code review menggunakan GPT dan static analysis. ' +
      'Karena code review itu penting, tapi kadang mata sudah lelah.',
    technologies: ['Python', 'OpenAI API', 'AST', 'Flask', 'Docker'],
    demoUrl: null,   // no live demo
    repoUrl: 'https://github.com/affandyyy/code-review-assistant',
    imageUrl: null,  // will fall back to placeholder
  },
  {
    id: 'project-4',
    name: 'Personal Finance Tracker',
    description:
      'Simple expense tracker dengan kategori otomatis dan insights spending pattern. ' +
      'Karena tracking keuangan itu penting, terutama budget kopi.',
    technologies: ['React Native', 'Node.js', 'MongoDB', 'Chart.js'],
    demoUrl: null,
    repoUrl: 'https://github.com/affandyyy/finance-tracker',
    imageUrl: 'assets/images/project-4.webp',
  },
];

// ---------------------------------------------------------------------------
// Navigation State (used by NavigationController)
// ---------------------------------------------------------------------------

/**
 * Shared navigation state object.
 * NavigationController reads and mutates this object.
 */
export const navState = {
  /** ID of the section currently visible in the viewport */
  activeSection: 'hero',
  /** Whether the mobile hamburger menu is open */
  isMobileMenuOpen: false,
  /** Ordered list of section IDs that appear in the page */
  sections: ['hero', 'about', 'notes'],
};

// ---------------------------------------------------------------------------
// NavigationController
// ---------------------------------------------------------------------------

/**
 * Initialises scroll-spy (IntersectionObserver) and nav-click handlers.
 * Safe to call multiple times — re-initialisation is a no-op.
 */
export function initNavigation() {
  const navLinks = document.querySelectorAll('.nav-link');

  // Attach click handlers for smooth scroll
  navLinks.forEach((link) => {
    link.addEventListener('click', handleNavClick);
  });

  // Hamburger button
  const hamburger = document.querySelector('.hamburger-btn');
  if (hamburger) {
    hamburger.addEventListener('click', toggleMobileMenu);
  }

  // Scroll spy via IntersectionObserver (with fallback)
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            updateActiveLink(entry.target.id);
          }
        });
      },
      { threshold: 0.4 }
    );

    navState.sections.forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }
  // If IntersectionObserver is not supported, nav links remain visible
  // without an active state — graceful degradation per Requirements 9.5
}

/**
 * Marks the nav link that points to `sectionId` as active and removes
 * the active class from all other links.
 *
 * @param {string} sectionId - The section ID to activate (e.g. 'projects')
 */
export function updateActiveLink(sectionId) {
  navState.activeSection = sectionId;

  document.querySelectorAll('.nav-link').forEach((link) => {
    const href = link.getAttribute('href');
    if (href === `#${sectionId}`) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

/**
 * Toggles the mobile navigation drawer open/closed.
 */
export function toggleMobileMenu() {
  navState.isMobileMenuOpen = !navState.isMobileMenuOpen;

  const drawer = document.querySelector('#mobile-menu');
  const hamburger = document.querySelector('.hamburger-btn');

  if (drawer) {
    drawer.classList.toggle('is-open', navState.isMobileMenuOpen);
  }
  if (hamburger) {
    hamburger.setAttribute('aria-expanded', String(navState.isMobileMenuOpen));
  }
}

/**
 * Handles a click on a nav link: prevents default jump, closes the mobile
 * menu, and smooth-scrolls to the target section.
 *
 * @param {Event} event
 */
export function handleNavClick(event) {
  const href = event.currentTarget.getAttribute('href');
  if (!href || !href.startsWith('#')) return;

  event.preventDefault();

  // Close mobile menu if open
  if (navState.isMobileMenuOpen) {
    toggleMobileMenu();
  }

  const targetId = href.slice(1);
  const target = document.getElementById(targetId);
  if (!target) return;

  // Graceful degradation for smooth scroll (Requirements 9.5)
  if ('scrollBehavior' in document.documentElement.style) {
    target.scrollIntoView({ behavior: 'smooth' });
  } else {
    target.scrollIntoView();
  }
}

// ---------------------------------------------------------------------------
// Project Card Renderer (Requirements 4.1 – 4.6)
// ---------------------------------------------------------------------------

/**
 * Renders a project card as an HTML string.
 *
 * - Always renders: name, description, technology badges
 * - Conditionally renders: demo link (only if demoUrl non-null)
 * - Conditionally renders: repo link (only if repoUrl non-null)
 * - Falls back to placeholder image on load error
 *
 * @param {Project} project
 * @returns {string} HTML string for the project card
 */
export function renderProjectCard(project) {
  const { name, description, technologies, demoUrl, repoUrl, imageUrl } = project;

  const placeholderSrc = 'assets/images/project-placeholder.webp';
  const imgSrc = imageUrl || placeholderSrc;

  const techBadges = technologies
    .map((tech) => `<span class="badge">${escapeHtml(tech)}</span>`)
    .join('');

  const demoLink = demoUrl
    ? `<a href="${escapeHtml(demoUrl)}" class="btn btn--outline btn--sm"
          target="_blank" rel="noopener noreferrer">
         Live Demo
       </a>`
    : '';

  const repoLink = repoUrl
    ? `<a href="${escapeHtml(repoUrl)}" class="btn btn--ghost btn--sm"
          target="_blank" rel="noopener noreferrer">
         View Repository
       </a>`
    : '';

  return `
<article class="project-card" data-project-id="${escapeHtml(project.id)}">
  <div class="project-card__image-wrapper">
    <img
      src="${escapeHtml(imgSrc)}"
      alt="${escapeHtml(name)} preview"
      class="project-card__image"
      loading="lazy"
      onerror="this.src='${placeholderSrc}'; this.alt='Project preview unavailable';"
    />
  </div>
  <div class="project-card__body">
    <h3 class="project-card__title">${escapeHtml(name)}</h3>
    <p class="project-card__description">${escapeHtml(description)}</p>
    <div class="project-card__tech">${techBadges}</div>
    <div class="project-card__links">
      ${demoLink}
      ${repoLink}
    </div>
  </div>
</article>`.trim();
}

// ---------------------------------------------------------------------------
// Responsive Layout Helper (Requirements 6.1 – 6.4)
// ---------------------------------------------------------------------------

/**
 * Returns the responsive breakpoint label for a given viewport width.
 *
 * @param {number} width - Viewport width in pixels
 * @returns {'mobile' | 'tablet' | 'desktop'}
 */
export function getLayoutForWidth(width) {
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

// ---------------------------------------------------------------------------
// Contrast Ratio Calculator (Requirements 1.3)
// ---------------------------------------------------------------------------

/**
 * Parses a CSS hex colour string (#rrggbb or #rgb) into [r, g, b] 0–255.
 *
 * @param {string} hex
 * @returns {[number, number, number]}
 */
function parseHex(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 0xff, (num >> 8) & 0xff, num & 0xff];
}

/**
 * Converts an sRGB channel value (0–255) to its linear-light equivalent
 * using the WCAG 2.x formula.
 *
 * @param {number} channel - 0–255
 * @returns {number} linear value 0–1
 */
function toLinear(channel) {
  const s = channel / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/**
 * Computes the WCAG relative luminance of a hex colour.
 *
 * @param {string} hex - e.g. '#e8e8f0'
 * @returns {number} luminance 0–1
 */
function relativeLuminance(hex) {
  const [r, g, b] = parseHex(hex);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Calculates the WCAG contrast ratio between two hex colours.
 * The ratio is always ≥ 1 (lighter / darker + 0.05 offset).
 *
 * @param {string} textColor - Hex colour of the text, e.g. '#e8e8f0'
 * @param {string} bgColor   - Hex colour of the background, e.g. '#0a0a0f'
 * @returns {number} contrast ratio (1–21)
 */
export function calculateContrastRatio(textColor, bgColor) {
  const L1 = relativeLuminance(textColor);
  const L2 = relativeLuminance(bgColor);
  const lighter = Math.max(L1, L2);
  const darker  = Math.min(L1, L2);
  return (lighter + 0.05) / (darker + 0.05);
}

// ---------------------------------------------------------------------------
// SEO Head Renderer (Requirements 10.1 – 10.5)
// ---------------------------------------------------------------------------

/**
 * @typedef {Object} SeoData
 * @property {string} name        - Engineer's name
 * @property {string} title       - Page title (used in <title> and og:title)
 * @property {string} description - Meta description
 * @property {string} [url]       - Canonical URL
 * @property {string} [image]     - OG image URL
 */

/**
 * Generates the full HTML `<head>` block for the portfolio page.
 *
 * @param {SeoData} seoData
 * @returns {string} HTML string for the <head> element
 */
export function renderHead(seoData) {
  const { name, title, description, url = '', image = '' } = seoData;

  return `<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="keywords" content="software engineer, portfolio, ${escapeHtml(name)}" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:image" content="${escapeHtml(image)}" />
  <meta property="og:url" content="${escapeHtml(url)}" />
  <meta property="og:type" content="website" />
  <meta name="twitter:card" content="summary_large_image" />
  ${url ? `<link rel="canonical" href="${escapeHtml(url)}" />` : ''}
</head>`;
}

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------

/**
 * Escapes HTML special characters to prevent XSS in rendered strings.
 *
 * @param {string} str
 * @returns {string}
 */
export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ---------------------------------------------------------------------------
// Entry point — called when the DOM is ready
// ---------------------------------------------------------------------------

/**
 * Bootstraps the portfolio page.
 * Renders project cards and initialises navigation.
 */
export function init() {
  // Set footer year dynamically (overrides the static fallback value)
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Render project cards into the projects grid
  // (replaces the static no-JS fallback cards with dynamically rendered ones)
  const grid = document.querySelector('.projects-grid');
  if (grid) {
    grid.innerHTML = projects.map(renderProjectCard).join('\n');
  }

  // Initialise navigation (scroll spy + smooth scroll)
  initNavigation();
}

// Auto-init when loaded as a regular script (not during tests)
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}
