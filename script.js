(() => {
  const header = document.getElementById('site-header');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('site-nav');
  const orderBar = document.getElementById('order-bar');
  const orderCount = document.getElementById('order-bar-count');
  const reviewBtn = document.getElementById('review-order');
  const sendBtn = document.getElementById('send-order');
  const sendDialogBtn = document.getElementById('send-order-dialog');
  const dialog = document.getElementById('order-dialog');
  const dialogBody = document.getElementById('order-dialog-body');
  const closeDialogBtn = document.getElementById('close-order');
  const nameInput = document.getElementById('order-name');
  const notesInput = document.getElementById('order-notes');
  const cart = new Map();

  const onScroll = () => { header.classList.toggle('scrolled', window.scrollY > 20); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    toggle.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
    nav.classList.toggle('open', !open);
  });

  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    nav.classList.remove('open');
  }));

  document.addEventListener('click', e => {
    if (!nav.contains(e.target) && !toggle.contains(e.target)) {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      nav.classList.remove('open');
    }
  });

  function totalItems() {
    let total = 0;
    for (const qty of cart.values()) total += qty;
    return total;
  }

  function updateBar() {
    const count = totalItems();
    orderCount.textContent = count + (count === 1 ? ' item' : ' items');
    orderBar.classList.toggle('visible', count > 0);
    document.body.classList.toggle('has-order-bar', count > 0);
  }

  function renderDialog() {
    if (cart.size === 0) {
      dialogBody.innerHTML = '<p class="order-empty">Your order is empty. Add items from the menu to get started.</p>';
      return;
    }
    dialogBody.innerHTML = [...cart.entries()].map(([item, qty]) => `
      <div class="order-line">
        <div class="order-line-info"><strong>${item}</strong></div>
        <div class="order-qty">
          <button type="button" class="qty-btn" data-action="decrease" data-item="${item}" aria-label="Reduce ${item} quantity">−</button>
          <span aria-label="Quantity">${qty}</span>
          <button type="button" class="qty-btn" data-action="increase" data-item="${item}" aria-label="Increase ${item} quantity">+</button>
        </div>
      </div>
    `).join('');
  }

  function addItem(item) {
    cart.set(item, (cart.get(item) || 0) + 1);
    updateBar();
    renderDialog();
  }

  document.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      addItem(btn.dataset.item);
      btn.classList.add('added');
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 6L9 17l-5-5"/></svg>Added';
      setTimeout(() => {
        btn.classList.remove('added');
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>Add to order';
      }, 1200);
    });
  });

  dialogBody.addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const item = btn.dataset.item;
    const qty = cart.get(item) || 0;
    if (btn.dataset.action === 'increase') cart.set(item, qty + 1);
    if (btn.dataset.action === 'decrease') {
      if (qty <= 1) cart.delete(item);
      else cart.set(item, qty - 1);
    }
    updateBar();
    renderDialog();
  });

  function buildOrderMessage() {
    const name = nameInput.value.trim();
    const notes = notesInput.value.trim();
    const lines = [...cart.entries()].map(([item, qty]) => `- ${item} x${qty}`);
    let msg = `Hello YOBIZ CAKE'S AND EVENTS,`;
    if (name) msg += ` my name is ${name}.`;
    msg += `\n\nI would like to place an order for the following:\n${lines.join('\n')}`;
    if (notes) msg += `\n\nAdditional details:\n${notes}`;
    msg += `\n\nPlease kindly confirm availability, pricing, and delivery/pickup options. Thank you.`;
    return msg;
  }

  function sendOrder() {
    if (cart.size === 0) return;
    const msg = buildOrderMessage();
    window.open('https://wa.me/2348054180867?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  }

  reviewBtn.addEventListener('click', () => { renderDialog(); dialog.showModal(); });
  closeDialogBtn.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  sendBtn.addEventListener('click', sendOrder);
  sendDialogBtn.addEventListener('click', sendOrder);

  document.getElementById('order-form').addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = fd.get('name').trim();
    const item = fd.get('item');
    const details = fd.get('details').trim();
    let msg = `Hello YOBIZ CAKE'S AND EVENTS, my name is ${name}.`;
    msg += `\n\nI would like to place an order for:\n- ${item}`;
    if (details) msg += `\n\nAdditional details:\n${details}`;
    msg += `\n\nPlease kindly confirm availability, pricing, and delivery/pickup options. Thank you.`;
    window.open('https://wa.me/2348054180867?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  });
})();
