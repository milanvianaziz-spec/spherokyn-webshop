/* ==========================================================================
   Spherokyn GmbH – Hyper Globe OS Webshop Interaktivität (WCAG 2.2 AA)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const navToggle = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isExpanded));
      primaryNav.classList.toggle('open', !isExpanded);
    });
  }

  let currentPlan = 'monthly';
  const btnMonthly = document.getElementById('btn-monthly');
  const btnYearly = document.getElementById('btn-yearly');
  const priceAmount = document.getElementById('price-amount');
  const pricePeriod = document.getElementById('price-period');

  function setPlan(plan) {
    currentPlan = plan;
    if (!btnMonthly || !btnYearly || !priceAmount || !pricePeriod) return;

    if (plan === 'monthly') {
      btnMonthly.setAttribute('aria-pressed', 'true');
      btnYearly.setAttribute('aria-pressed', 'false');
      priceAmount.textContent = '299 €';
      pricePeriod.textContent = 'pro Monat / Seat (netto)';
    } else {
      btnMonthly.setAttribute('aria-pressed', 'false');
      btnYearly.setAttribute('aria-pressed', 'true');
      priceAmount.textContent = '3.499 €';
      pricePeriod.textContent = 'pro Jahr / Seat (netto)';
    }
  }

  if (btnMonthly && btnYearly) {
    btnMonthly.addEventListener('click', () => setPlan('monthly'));
    btnYearly.addEventListener('click', () => setPlan('yearly'));
  }

  const CART_KEY = 'spherokyn_cart_v1';
  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch (e) {
    cart = [];
  }

  const cartCountEl = document.getElementById('cart-count');
  const cartDialog = document.getElementById('cart-dialog');
  const openCartBtn = document.getElementById('open-cart-btn');
  const closeCartBtn = document.getElementById('close-cart-btn');
  const addToCartBtn = document.getElementById('add-to-cart-btn');
  const clearCartBtn = document.getElementById('clear-cart-btn');

  const cartEmptyMsg = document.getElementById('cart-empty-msg');
  const cartItemsContainer = document.getElementById('cart-items-container');
  const cartListEl = document.getElementById('cart-list');
  const subtotalEl = document.getElementById('cart-subtotal');
  const taxEl = document.getElementById('cart-tax');
  const totalEl = document.getElementById('cart-total');
  const checkoutForm = document.getElementById('checkout-form');
  const checkoutError = document.getElementById('checkout-error');
  const checkoutSuccess = document.getElementById('checkout-success');

  function formatEuro(val) {
    return val.toLocaleString('de-AT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (e) {
      // Fallback
    }
    updateCartUI();
  }

  function updateCartUI() {
    const totalSeats = cart.reduce((sum, item) => sum + item.qty, 0);
    if (cartCountEl) {
      cartCountEl.textContent = String(totalSeats);
    }

    if (!cartListEl || !cartEmptyMsg || !cartItemsContainer) return;

    if (cart.length === 0) {
      cartEmptyMsg.hidden = false;
      cartItemsContainer.hidden = true;
      return;
    }

    cartEmptyMsg.hidden = true;
    cartItemsContainer.hidden = false;
    cartListEl.innerHTML = '';

    let subtotal = 0;
    cart.forEach((item, index) => {
      const lineTotal = item.unitPrice * item.qty;
      subtotal += lineTotal;

      const li = document.createElement('li');
      li.className = 'cart-item';
      li.innerHTML = `
        <div>
          <strong>${item.name}</strong><br>
          <span>${item.qty} &times; ${formatEuro(item.unitPrice)} netto</span>
        </div>
        <div>
          <strong>${formatEuro(lineTotal)}</strong>
          <button type="button" class="btn btn-outline" data-remove-idx="${index}" aria-label="${item.name} entfernen" style="margin-left:0.5rem;padding:0.25rem 0.6rem;min-height:36px;">Entfernen</button>
        </div>
      `;
      cartListEl.appendChild(li);
    });

    cartListEl.querySelectorAll('[data-remove-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-remove-idx'));
        cart.splice(idx, 1);
        saveCart();
      });
    });

    const tax = subtotal * 0.2;
    const total = subtotal + tax;

    if (subtotalEl) subtotalEl.textContent = formatEuro(subtotal);
    if (taxEl) taxEl.textContent = formatEuro(tax);
    if (totalEl) totalEl.textContent = formatEuro(total);
  }

  function openCartModal() {
    if (!cartDialog) return;
    if (checkoutSuccess) checkoutSuccess.hidden = true;
    if (checkoutError) checkoutError.hidden = true;
    updateCartUI();
    if (typeof cartDialog.showModal === 'function') {
      cartDialog.showModal();
    } else {
      cartDialog.setAttribute('open', 'true');
    }
  }

  function closeCartModal() {
    if (!cartDialog) return;
    if (typeof cartDialog.close === 'function') {
      cartDialog.close();
    } else {
      cartDialog.removeAttribute('open');
    }
    if (openCartBtn) openCartBtn.focus();
  }

  if (openCartBtn) openCartBtn.addEventListener('click', openCartModal);
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCartModal);

  if (addToCartBtn) {
    addToCartBtn.addEventListener('click', () => {
      const qtyInput = document.getElementById('seat-qty');
      let qty = qtyInput ? parseInt(qtyInput.value, 10) : 1;
      if (isNaN(qty) || qty < 1) qty = 1;
      if (qty > 500) qty = 500;

      const isYearly = currentPlan === 'yearly';
      const planId = isYearly ? 'hyper-globe-yearly' : 'hyper-globe-monthly';
      const planName = isYearly
        ? 'Hyper Globe OS – Jahreslizenz (Seat)'
        : 'Hyper Globe OS – Monatslizenz (Seat)';
      const unitPrice = isYearly ? 3499 : 299;

      const existing = cart.find((item) => item.id === planId);
      if (existing) {
        existing.qty += qty;
      } else {
        cart.push({ id: planId, name: planName, unitPrice, qty });
      }

      saveCart();
      openCartModal();
    });
  }

  if (clearCartBtn) {
    clearCartBtn.addEventListener('click', () => {
      cart = [];
      saveCart();
    });
  }

  if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (checkoutError) checkoutError.hidden = true;

      const company = document.getElementById('co-company').value.trim();
      const email = document.getElementById('co-email').value.trim();
      const terms = document.getElementById('co-terms').checked;

      if (!company || !email || !email.includes('@') || !terms) {
        if (checkoutError) {
          checkoutError.textContent =
            'Bitte geben Sie Ihren Unternehmensnamen und eine gültige geschäftliche E-Mail-Adresse an und akzeptieren Sie die Lizenz- und Datenschutzbedingungen.';
          checkoutError.hidden = false;
        }
        return;
      }

      const mockOrderId = 'SPH-' + Math.floor(100000 + Math.random() * 900000);
      cart = [];
      saveCart();

      if (cartEmptyMsg) cartEmptyMsg.hidden = true;
      if (cartItemsContainer) cartItemsContainer.hidden = true;
      if (checkoutSuccess) {
        checkoutSuccess.innerHTML = `
          <strong>Vielen Dank, ${company}!</strong><br>
          Ihre Mock-Bestellung (<strong>${mockOrderId}</strong>) für <em>Hyper Globe OS</em> wurde erfolgreich simuliert. Eine Bestätigung und der temporäre Enterprise-Lizenzschlüssel wurden an <strong>${email}</strong> übermittelt.
        `;
        checkoutSuccess.hidden = false;
      }
      checkoutForm.reset();
    });
  }

  const contactForm = document.getElementById('contact-form');
  const contactError = document.getElementById('contact-error');
  const contactSuccess = document.getElementById('contact-success');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (contactError) contactError.hidden = true;
      if (contactSuccess) contactSuccess.hidden = true;

      const name = document.getElementById('c-name').value.trim();
      const company = document.getElementById('c-company').value.trim();
      const email = document.getElementById('c-email').value.trim();
      const message = document.getElementById('c-message').value.trim();
      const privacy = document.getElementById('c-privacy').checked;

      if (!name || !company || !email || !email.includes('@') || !message || !privacy) {
        if (contactError) {
          contactError.textContent =
            'Bitte füllen Sie alle Pflichtfelder (*) vollständig aus und stimmen Sie der Datenschutzerklärung zu.';
          contactError.hidden = false;
        }
        return;
      }

      if (contactSuccess) {
        contactSuccess.innerHTML = `
          <strong>Nachricht erfolgreich übermittelt (Mock)!</strong><br>
          Vielen Dank, ${name} (${company}). Unser B2B-Team in Wien hat Ihre Anfrage erhalten und meldet sich in Kürze unter <strong>${email}</strong>.
        `;
        contactSuccess.hidden = false;
      }
      contactForm.reset();
    });
  }

  const COOKIE_KEY = 'spherokyn_cookie_consent_v1';
  const cookieBanner = document.getElementById('cookie-banner');
  const acceptCookiesBtn = document.getElementById('cookie-accept-btn');
  const essentialCookiesBtn = document.getElementById('cookie-essential-btn');
  const openCookieSettingsBtn = document.getElementById('open-cookie-settings');

  function getCookieChoice() {
    try {
      return localStorage.getItem(COOKIE_KEY);
    } catch (e) {
      return null;
    }
  }

  function setCookieChoice(value) {
    try {
      localStorage.setItem(COOKIE_KEY, value);
    } catch (e) {
      // Ignorieren
    }
    if (cookieBanner) {
      cookieBanner.hidden = true;
    }
  }

  if (cookieBanner && !getCookieChoice()) {
    cookieBanner.hidden = false;
  }

  if (acceptCookiesBtn) {
    acceptCookiesBtn.addEventListener('click', () => setCookieChoice('all'));
  }

  if (essentialCookiesBtn) {
    essentialCookiesBtn.addEventListener('click', () => setCookieChoice('essential'));
  }

  if (openCookieSettingsBtn && cookieBanner) {
    openCookieSettingsBtn.addEventListener('click', () => {
      cookieBanner.hidden = false;
      const focusTarget = essentialCookiesBtn || acceptCookiesBtn;
      if (focusTarget) focusTarget.focus();
    });
  }

  updateCartUI();
});
