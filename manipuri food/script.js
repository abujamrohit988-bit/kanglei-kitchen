const menuItems = [
  {
    id: 1,
    name: "Hawaijar Chagempomba",
    desc: "Traditional full course meal with rice, eromba, chamthong & sides.",
    price: 299,
    category: "rice",
    rating: 4.9,
    prep: "25 min",
    badge: "Best Seller",
    badgeClass: "best",
    image: "hawaijar.jpg"
  },
  {
    id: 2,
    name: "Eromba",
    desc: "Spicy mashed vegetables with fermented fish and king chilli.",
    price: 179,
    category: "curry",
    rating: 4.8,
    prep: "15 min",
    badge: "Hot",
    badgeClass: "",
    image: "eromba2.jpg"
  },
  {
    id: 3,
    name: "Kangsoi",
    desc: "Healthy vegetable stew cooked with local herbs and spices.",
    price: 149,
    category: "curry",
    rating: 4.7,
    prep: "18 min",
    badge: "Veg",
    badgeClass: "veg",
    image: "kangsoi.jpg"
  },
  {
    id: 4,
    name: "Yongchak Singju",
    desc: "Traditional Manipuri spicy salad with locust beans & vegetables.",
    price: 129,
    category: "snacks",
    rating: 4.6,
    prep: "10 min",
    badge: "Fresh",
    badgeClass: "veg",
    image: "yongchaksingju.jpg"
  },
  {
    id: 5,
    name: "Paknam",
    desc: "Steamed gram flour cake wrapped in banana leaf.",
    price: 159,
    category: "snacks",
    rating: 4.8,
    prep: "20 min",
    badge: "Traditional",
    badgeClass: "",
    image: "paknam.jpg"
  },
  {
    id: 6,
    name: "Chakhao Kheer",
    desc: "Sweet Manipuri pudding made with aromatic black rice & nuts.",
    price: 139,
    category: "snacks",
    rating: 4.9,
    prep: "12 min",
    badge: "Popular",
    badgeClass: "best",
    image: "kheer.jpg"
  },
  {
    id: 7,
    name: "Nga Atoiba",
    desc: "Spicy Manipuri fish curry cooked with local herbs and chillies.",
    price: 219,
    category: "curry",
    rating: 4.8,
    prep: "22 min",
    badge: "Non-Veg",
    badgeClass: "",
    image: "nga-atoiba.jpg"
  },
  {
    id: 8,
    name: "Utti",
    desc: "Fermented soybean cake — a bold Manipuri condiment side dish.",
    price: 99,
    category: "snacks",
    rating: 4.5,
    prep: "5 min",
    badge: "Veg",
    badgeClass: "veg",
    image: "utti.jpg"
  }
];

let cart = [];

const menuGrid        = document.getElementById('menuGrid');
const cartDrawer      = document.getElementById('cartDrawer');
const cartOverlay     = document.getElementById('cartOverlay');
const cartBtn         = document.getElementById('cartBtn');
const cartClose       = document.getElementById('cartClose');
const cartItemsEl     = document.getElementById('cartItems');
const cartCount       = document.getElementById('cartCount');
const cartSubtotal    = document.getElementById('cartSubtotal');
const cartTotal       = document.getElementById('cartTotal');
const cartFooter      = document.getElementById('cartFooter');
const cartEmpty       = document.getElementById('cartEmpty');
const whatsappOrderBtn = document.getElementById('whatsappOrderBtn');
const clearCartBtn    = document.getElementById('clearCartBtn');
const toast           = document.getElementById('toast');
const newsletterEmail = document.getElementById('newsletterEmail');
const newsletterBtn   = document.getElementById('newsletterBtn');
const newsletterMsg   = document.getElementById('newsletterMsg');

let _revealObserver = null;

function revealAnimations() {
  if (_revealObserver) {
    _revealObserver.disconnect();
  }

  _revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        _revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.fade-in:not(.visible)').forEach(el => {
    _revealObserver.observe(el);
  });
}

function renderMenu(items) {
  menuGrid.innerHTML = '';

  if (items.length === 0) {
    menuGrid.innerHTML = '<p style="text-align:center;color:var(--text-light);grid-column:1/-1;padding:40px 0;">No dishes in this category yet.</p>';
    return;
  }

  items.forEach(item => {
    const cartItem = cart.find(c => c.id === item.id);
    const qty = cartItem ? cartItem.qty : 0;

    const card = document.createElement('div');
    card.className = 'menu-card fade-in';

    card.innerHTML = `
      <div class="menu-card-img">
        <img src="${item.image}" alt="${item.name}" loading="lazy">
        <span class="menu-card-badge ${item.badgeClass}">${item.badge}</span>
        <button class="menu-card-fav" aria-label="Add to favourites">
          <i class="fas fa-heart"></i>
        </button>
      </div>
      <div class="menu-card-body">
        <h3>${item.name}</h3>
        <p>${item.desc}</p>
        <div class="menu-card-meta">
          <span class="rating"><i class="fas fa-star"></i> ${item.rating}</span>
          <span class="prep-time"><i class="fas fa-clock"></i> ${item.prep}</span>
        </div>
        <div class="menu-card-footer">
          <div class="price">₹${item.price}</div>
          <div class="add-btn ${qty > 0 ? 'in-cart' : ''}">
            <button class="qty-btn minus" aria-label="Remove one">−</button>
            <span class="qty-display">${qty}</span>
            <button class="add-plus">${qty > 0 ? '+' : 'Add'}</button>
          </div>
        </div>
      </div>
    `;

    card.querySelector('.minus').addEventListener('click', e => {
      e.stopPropagation();
      updateCart(item.id, -1);
    });
    card.querySelector('.add-plus').addEventListener('click', e => {
      e.stopPropagation();
      updateCart(item.id, 1);
    });
    card.querySelector('.menu-card-fav').addEventListener('click', function(e) {
      e.stopPropagation();
      this.classList.toggle('liked');
    });

    menuGrid.appendChild(card);
  });

  revealAnimations();
}

function updateCart(id, change) {
  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.qty += change;
    if (existing.qty <= 0) {
      cart = cart.filter(item => item.id !== id);
    }
  } else {
    if (change < 1) return;
    const item = menuItems.find(m => m.id === id);
    if (!item) return;
    cart.push({ ...item, qty: 1 });
    showToast(`${item.name} added to cart 🛒`);
  }

  const activeBtn = document.querySelector('.cat-btn.active');
  const activecat = activeBtn ? activeBtn.dataset.cat : 'all';
  const filtered = activecat === 'all'
    ? menuItems
    : menuItems.filter(i => i.category === activecat);

  renderMenu(filtered);
  renderCart();
}

function renderCart() {
  cartItemsEl.innerHTML = '';

  if (cart.length === 0) {
    cartEmpty.style.display  = 'block';
    cartFooter.style.display = 'none';
  } else {
    cartEmpty.style.display  = 'none';
    cartFooter.style.display = 'block';

    cart.forEach(item => {
      const div = document.createElement('div');
      div.className = 'cart-item';
      div.innerHTML = `
        <div class="cart-item-img">
          <img src="${item.image}" alt="${item.name}">
        </div>
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <div class="item-price">₹${item.price}</div>
          <div class="cart-item-controls">
            <button class="item-qty-btn remove" aria-label="Decrease quantity">−</button>
            <span class="item-qty">${item.qty}</span>
            <button class="item-qty-btn add" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <div class="cart-item-total">₹${item.price * item.qty}</div>
      `;

      div.querySelector('.remove').addEventListener('click', () => updateCart(item.id, -1));
      div.querySelector('.add').addEventListener('click',    () => updateCart(item.id,  1));
      cartItemsEl.appendChild(div);
    });
  }

  updateTotals();
}

function updateTotals() {
  const totalQty   = cart.reduce((acc, item) => acc + item.qty, 0);
  const totalPrice = cart.reduce((acc, item) => acc + item.qty * item.price, 0);

  cartCount.textContent    = totalQty;
  cartSubtotal.textContent = `₹${totalPrice}`;
  cartTotal.textContent    = `₹${totalPrice}`;
}

function openCart() {
  cartDrawer.classList.add('open');
  cartOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  cartDrawer.classList.remove('open');
  cartOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

cartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

whatsappOrderBtn.addEventListener('click', () => {
  if (cart.length === 0) return;

  let message = '🍛 *Kanglei Kitchen Order*\n\n';
  cart.forEach(item => {
    message += `• ${item.name} x ${item.qty} = ₹${item.qty * item.price}\n`;
  });
  const total = cart.reduce((acc, item) => acc + item.qty * item.price, 0);
  message += `\n💰 *Total: ₹${total}*`;
  message += '\n\n📍 Please share your delivery location.';

  window.open(
    `https://wa.me/918787500511?text=${encodeURIComponent(message)}`,
    '_blank',
    'noopener,noreferrer'
  );
});

clearCartBtn.addEventListener('click', () => {
  cart = [];
  const activeBtn = document.querySelector('.cat-btn.active');
  const activecat = activeBtn ? activeBtn.dataset.cat : 'all';
  const filtered  = activecat === 'all'
    ? menuItems
    : menuItems.filter(i => i.category === activecat);
  renderMenu(filtered);
  renderCart();
  showToast('Cart cleared');
});

document.querySelectorAll('.cat-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelector('.cat-btn.active').classList.remove('active');
    btn.classList.add('active');

    const category = btn.dataset.cat;
    const filtered = category === 'all'
      ? menuItems
      : menuItems.filter(item => item.category === category);

    renderMenu(filtered);
  });
});

const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navLinks.classList.toggle('open');
});

document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navLinks.classList.remove('open');
  });
});

const navbar    = document.getElementById('navbar');
const backToTop = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
  backToTop.classList.toggle('visible', window.scrollY > 400);
}, { passive: true });

document.querySelectorAll('.faq-item').forEach(item => {
  item.querySelector('.faq-q').addEventListener('click', () => {
    document.querySelectorAll('.faq-item.open').forEach(open => {
      if (open !== item) open.classList.remove('open');
    });
    item.classList.toggle('open');
  });
});

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

let _toastTimer = null;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  if (_toastTimer) clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

if (newsletterBtn && newsletterEmail && newsletterMsg) {
  newsletterBtn.addEventListener('click', () => {
    const email = newsletterEmail.value.trim();

    if (!email) {
      newsletterMsg.textContent = 'Please enter your email address.';
      newsletterMsg.className = 'newsletter-msg error';
      return;
    }
    if (!isValidEmail(email)) {
      newsletterMsg.textContent = 'Please enter a valid email address.';
      newsletterMsg.className = 'newsletter-msg error';
      return;
    }

    /* Replace this comment with your actual API / email service call */
    newsletterMsg.textContent = '🎉 Thank you for subscribing!';
    newsletterMsg.className = 'newsletter-msg success';
    newsletterEmail.value = '';

    setTimeout(() => {
      newsletterMsg.textContent = '';
      newsletterMsg.className = 'newsletter-msg';
    }, 4000);
  });

  newsletterEmail.addEventListener('keydown', e => {
    if (e.key === 'Enter') newsletterBtn.click();
  });
}
renderMenu(menuItems);
renderCart();