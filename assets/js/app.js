document.addEventListener('DOMContentLoaded', () => {
  const navToggle = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      primaryNav.classList.toggle('open', !expanded);
    });
  }

  let selectedBilling = 'monthly';
  const btnMonthly = document.getElementById('btn-monthly');
  const btnYearly = document.getElementById('btn-yearly');
  const priceAmount = document.getElementById('price-amount');
  const pricePeriod = document.getElementById('price-period');

  function switchBilling(plan) {
    selectedBilling = plan;
    if (!btnMonthly || !btnYearly || !priceAmount || !pricePeriod) return;

    const isMonthly = plan === 'monthly';
    btnMonthly.setAttribute('aria-pressed', String(isMonthly));
    btnYearly.setAttribute('aria-pressed', String(!isMonthly));
    priceAmount.textContent = isMonthly ? '299 €' : '3.499 €';
    pricePeriod.textContent = isMonthly ? 'pro Monat / Seat (netto)' : 'pro Jahr / Seat (netto)';
  }

  if (btnMonthly && btnYearly) {
    btnMonthly.addEventListener('click', () => switchBilling('monthly'));
    btnYearly.addEventListener('click', () => switchBilling('yearly'));
  }

  const STORAGE_CART = 'spherokyn_cart_v1';
  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem(STORAGE_CART)) || [];
  } catch (err) {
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

  function formatCurrency(amount) {
    return amount.toLocaleString('de-AT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  }

  function persistCart() {
    try {
      localStorage.setItem(STORAGE_CART, JSON.stringify(cart));
    } catch (err) {
      // Speicher im privaten Modus ggf. eingeschränkt
    }
    renderCart();
  }

  function renderCart() {
    const seatCount = cart.reduce((acc, item) => acc + item.qty, 0);
    if (cartCountEl) {
      cartCountEl.textContent = String(seatCount);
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
      const rowTotal = item.unitPrice * item.qty;
      subtotal += rowTotal;

      const li = document.createElement('li');
      li.className = 'cart-item';
      li.innerHTML = `
        <div>
          <strong>${item.name}</strong><br>
          <span>${item.qty} &times; ${formatCurrency(item.unitPrice)} netto</span>
        </div>
        <div>
          <strong>${formatCurrency(rowTotal)}</strong>
          <button type="button" class="btn btn-outline cart-remove-btn" data-remove-idx="${index}" aria-label="${item.name} entfernen">Entfernen</button>
        </div>
      `;
      cartListEl.appendChild(li);
    });

    cartListEl.querySelectorAll('[data-remove-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-remove-idx'));
        cart.splice(idx, 1);
        persistCart();
      });
    });

    const vat = subtotal * 0.2;
    const total = subtotal + vat;

    if (subtotalEl) subtotalEl.textContent = formatCurrency(subtotal);
    if (taxEl) taxEl.textContent = formatCurrency(vat);
    if (totalEl) totalEl.textContent = formatCurrency(total);
  }

  function openCart() {
    if (!cartDialog) return;
    if (checkoutSuccess) checkoutSuccess.hidden = true;
    if (checkoutError) checkoutError.hidden = true;
    renderCart();
    if (typeof cartDialog.showModal === 'function') {
      cartDialog.showModal();
    } else {
      cartDialog.setAttribute('open', 'true');
    }
  }

  function closeCart() {
    if (!cartDialog) return;
    if (typeof cartDialog.close === 'function') {
      cartDialog.close();
    } else {
      cartDialog.removeAttribute('open');
    }
    if (openCartBtn) openCartBtn.focus();
  }

  if (openCartBtn) openCartBtn.addEventListener('click', openCart);
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);

  if (addToCartBtn) {
    addToCartBtn.addEventListener('click', () => {
      const qtyInput = document.getElementById('seat-qty');
      let qty = qtyInput ? parseInt(qtyInput.value, 10) : 1;
      if (isNaN(qty) || qty < 1) qty = 1;
      if (qty > 500) qty = 500;

      const yearly = selectedBilling === 'yearly';
      const id = yearly ? 'hyper-globe-yearly' : 'hyper-globe-monthly';
      const name = yearly
        ? 'Hyper Globe OS – Jahreslizenz (Seat)'
        : 'Hyper Globe OS – Monatslizenz (Seat)';
      const unitPrice = yearly ? 3499 : 299;

      const found = cart.find((item) => item.id === id);
      if (found) {
        found.qty += qty;
      } else {
        cart.push({ id, name, unitPrice, qty });
      }

      persistCart();
      openCart();
    });
  }

  if (clearCartBtn) {
    clearCartBtn.addEventListener('click', () => {
      cart = [];
      persistCart();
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
            'Bitte tragen Sie Ihren Unternehmensnamen und eine gültige geschäftliche E-Mail-Adresse ein und stimmen Sie den Lizenz- und Datenschutzbedingungen zu.';
          checkoutError.hidden = false;
        }
        return;
      }

      const orderRef = 'SPH-' + Math.floor(100000 + Math.random() * 900000);
      cart = [];
      persistCart();

      if (cartEmptyMsg) cartEmptyMsg.hidden = true;
      if (cartItemsContainer) cartItemsContainer.hidden = true;
      if (checkoutSuccess) {
        checkoutSuccess.innerHTML = `
          <strong>Vielen Dank für Ihre Bestellung, ${company}.</strong><br>
          Ihre Auftragsbestätigung (Referenz <strong>${orderRef}</strong>) sowie die Zugangsdaten für <em>Hyper Globe OS</em> wurden an <strong>${email}</strong> gesendet.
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
            'Bitte füllen Sie alle Pflichtfelder (*) vollständig aus und bestätigen Sie den Hinweis zum Datenschutz.';
          contactError.hidden = false;
        }
        return;
      }

      if (contactSuccess) {
        contactSuccess.innerHTML = `
          <strong>Vielen Dank, ${name} (${company}).</strong><br>
          Ihre Nachricht ist bei uns eingegangen. Unser Team meldet sich in Kürze unter <strong>${email}</strong> bei Ihnen.
        `;
        contactSuccess.hidden = false;
      }
      contactForm.reset();
    });
  }

  const STORAGE_CONSENT = 'spherokyn_consent_v1';
  const cookieBanner = document.getElementById('cookie-banner');
  const acceptCookiesBtn = document.getElementById('cookie-accept-btn');
  const essentialCookiesBtn = document.getElementById('cookie-essential-btn');
  const openCookieSettingsBtn = document.getElementById('open-cookie-settings');

  function readConsent() {
    try {
      return localStorage.getItem(STORAGE_CONSENT);
    } catch (err) {
      return null;
    }
  }

  function saveConsent(choice) {
    try {
      localStorage.setItem(STORAGE_CONSENT, choice);
    } catch (err) {
      // Speicher ggf. nicht verfügbar
    }
    if (cookieBanner) {
      cookieBanner.hidden = true;
    }
  }

  if (cookieBanner && !readConsent()) {
    cookieBanner.hidden = false;
  }

  if (acceptCookiesBtn) {
    acceptCookiesBtn.addEventListener('click', () => saveConsent('all'));
  }

  if (essentialCookiesBtn) {
    essentialCookiesBtn.addEventListener('click', () => saveConsent('essential'));
  }

  if (openCookieSettingsBtn && cookieBanner) {
    openCookieSettingsBtn.addEventListener('click', () => {
      cookieBanner.hidden = false;
      const target = essentialCookiesBtn || acceptCookiesBtn;
      if (target) target.focus();
    });
  }

  renderCart();
});
