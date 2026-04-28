/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   DigiVault â€” script.js
   Requires: firebase.js loaded first (sets window.DVAuth, window.DVDB)
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

/* â”€â”€â”€ STATE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
const state = {
  coins:           0,
  currentUser:     null,
  currentScreen:   'screen-intro',
  prevScreen:      null,
  obSlide:         0,
  bannerSlide:     0,
  bannerTimer:     null,
  currentCategory: null,
  currentSubcat:   null,
  currentProduct:  null,
  pendingCoinPkg:  null,
};

/* Admin rules */
const ADMIN_EMAIL = 'ra1@gmail.com';
function isAdminEmail(email) {
  return (email || '').trim().toLowerCase() === ADMIN_EMAIL;
}
function isAdminProduct(p) {
  if (!p) return false;
  return (
    p.role === 'admin' ||
    p.source === 'admin' ||
    p.isStoreProduct === true ||
    isAdminEmail(p.ownerEmail)
  );
}
function isSoldProduct(p) {
  return (p?.status || '').toString().toLowerCase() === 'sold';
}
function isDeletedProduct(p) {
  return (p?.status || '').toString().toLowerCase() === 'deleted';
}

const CATEGORIES = [
  { id: 'game',  name: 'Game Accounts',     emoji: '🎮', color: '#0f3460' },
  { id: 'web',   name: 'Website Templates', emoji: '🌐', color: '#1a2a4a' },
  { id: 'canva', name: 'Canva Templates',   emoji: '🎨', color: '#2d0a3e' },
  { id: 'other', name: 'Other Digital',     emoji: '💾', color: '#0a1a1a' },
];
const SUBCATEGORIES = {
  'Game Accounts':     [
    { name: 'PUBG',         emoji: '🎯', img: 'https://upload.wikimedia.org/wikipedia/en/4/44/PlayerUnknown%27s_Battlegrounds_Mobile.webp' },
    { name: 'Fortnite',     emoji: '🏗️', img: 'https://upload.wikimedia.org/wikipedia/commons/7/7c/Fortnite_F_lettermark_logo.png' },
    { name: 'eFootball',    emoji: '⚽', img: 'https://play-lh.googleusercontent.com/o-iscF0u9uAm9jaems25nNUw3cIgxrzIELVTy-DPKb3CxN0_HLBcaWoeetZca_BBOp_u_NXeyQKz0nJkXiFMkA=w240-h480-rw' },
    { name: 'Clash Royale', emoji: '⚔️', img: 'https://cdna.artstation.com/p/assets/images/images/029/816/228/large/brice-laville-saint-martin-app-icon-cr-2020.jpg?1692911026' },
  ],
  'Website Templates': [
    { name: 'Ecommerce', emoji: '🛒' },
    { name: 'Portfolio', emoji: '💼' },
    { name: 'Agency',    emoji: '🏢' },
    { name: 'Restaurant', emoji: '🍽️' },
  ],
  'Canva Templates':   [
    { name: 'Instagram', emoji: '📸' },
    { name: 'Business',  emoji: '📊' },
    { name: 'Resume',    emoji: '📄' },
    { name: 'Menu',      emoji: '🍴' },
  ],
  'Other Digital': [
    { name: 'E-books', emoji: '📚' },
    { name: 'Music',   emoji: '🎵' },
    { name: 'NFTs',    emoji: '🖼️' },
    { name: 'Misc',    emoji: '💾' },
  ],
};

const PRODUCTS = [
{ id: 1,  title: 'PUBG Diamond Account',    sub: 'Game Accounts',     price: '$45.00',  emoji: '🎯', seller: 'ProGamer99',  reviews: 220, location: 'Erbil, Iraq',     contact: { platform: 'telegram',  value: '@ProGamer99'   }, desc: 'High-level PUBG account with Diamond rank, rare skins and battle pass. Fully verified.' },
  { id: 2,  title: 'Fortnite OG Account',     sub: 'Game Accounts',     price: '$120.00', emoji: '🏗️', seller: 'VaultDeals',  reviews: 180, location: 'Dubai, UAE',      contact: { platform: 'telegram',  value: '@VaultDeals'   }, desc: 'Original Fortnite account from Season 1 with exclusive OG skins. Very rare.' },
  { id: 3,  title: 'EA FC 25 Ultimate Team',  sub: 'Game Accounts',     price: '$35.00',  emoji: '⚽', seller: 'FCSeller',    reviews: 95,  location: 'Cairo, Egypt',    contact: { platform: 'discord',   value: 'FCSeller#4521' }, desc: 'EA FC 25 account with 500k coins, multiple Icons, and active Ultimate Team squad.' },
  { id: 4,  title: 'Shopify Ecom Template',   sub: 'Website Templates', price: '$29.00',  emoji: '🛒', seller: 'WebCraft',    reviews: 310, location: 'London, UK',      contact: { platform: 'instagram', value: '@webcraft.store' }, desc: 'Professional Shopify-ready ecommerce template. Fully responsive, dark mode.' },
  { id: 5,  title: 'Portfolio Pro Template',  sub: 'Website Templates', price: '$19.00',  emoji: '💼', seller: 'DesignLab',   reviews: 148, location: 'Berlin, Germany', contact: { platform: 'telegram',  value: '@designlab_pro' }, desc: 'Clean, modern portfolio site template for freelancers and creatives.' },
  { id: 6,  title: 'Instagram Pack 2024',     sub: 'Canva Templates',   price: '$9.00',   emoji: '📸', seller: 'CanvaQueen',  reviews: 506, location: 'Riyadh, KSA',    contact: { platform: 'instagram', value: '@canvaqueen.co' }, desc: '50 fully editable Instagram post & story templates. Modern minimal style.' },
  { id: 7,  title: 'Business Branding Kit',   sub: 'Canva Templates',   price: '$15.00',  emoji: '📊', seller: 'BrandMaker',  reviews: 230, location: 'Amman, Jordan',   contact: { platform: 'whatsapp',  value: '+962790001234' }, desc: 'Complete business branding kit in Canva.' },
  { id: 10, title: 'Clash Royale Max',        sub: 'Game Accounts',     price: '$55.00',  emoji: '⚔️', seller: 'ClashKing',   reviews: 160, location: 'Baghdad, Iraq',   contact: { platform: 'telegram',  value: '@clashking_iq' }, desc: 'Level 14 Clash Royale account with all cards maxed. Legendary arena.' },
  { id: 11, title: 'Agency Website Template', sub: 'Website Templates', price: '$39.00',  emoji: '🏢', seller: 'AgencyHub',   reviews: 200, location: 'Toronto, CA',     contact: { platform: 'facebook',  value: 'facebook.com/agencyhub' }, desc: 'Premium agency website template with animated hero and service pages.' },
  { id: 12, title: 'Resume Canva Pack',       sub: 'Canva Templates',   price: '$7.00',   emoji: '📄', seller: 'ResumeAce',   reviews: 340, location: 'Beirut, Lebanon', contact: { platform: 'phone',     value: '+961 3 123 456' }, desc: '10 modern Canva resume templates. ATS-friendly, easy to edit.' },
];

const COIN_PACKAGES = [
  { id: 'c100',  coins: 100,  price: '$1.99',  label: 'Starter Pack', bonus: ''           },
  { id: 'c500',  coins: 500,  price: '$8.99',  label: 'Basic Pack',   bonus: '+50 Bonus'  },
  { id: 'c1500', coins: 1500, price: '$24.99', label: 'Pro Pack',     bonus: '+200 Bonus' },
  { id: 'c5000', coins: 5000, price: '$74.99', label: 'Elite Pack',   bonus: '+800 Bonus' },
];

const NOTIFICATIONS = [
  { title: 'Welcome to DigiVault!',   msg: 'Your account is ready. Start exploring premium digital assets.',        time: 'Just now',    read: false },
  { title: 'New products added',      msg: '15 new game accounts just listed. Check them out now.',                 time: '2 min ago',   read: false },
{ title: '🎉 Special Offer',        msg: 'Buy any coin pack this week and get 10% bonus coins free.',             time: '1 hour ago',  read: true  },
  { title: 'Verified sellers update', msg: '4 new verified sellers have joined DigiVault marketplace.',             time: '3 hours ago', read: true  },
];

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   SCREEN MANAGEMENT
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const APP_SCREENS = [
  'screen-home', 'screen-categories', 'screen-subcategories',
  'screen-products', 'screen-detail', 'screen-coins',
  'screen-notifications', 'screen-profile', 'screen-settings',
];

/* Pre-auth screens — sidebar + nav must be hidden */
const PRE_AUTH_SCREENS = [
  'screen-intro','screen-auth','screen-login',
  'screen-signup','screen-success','screen-onboarding',
];

function showScreen(id) {
  const allScreens   = document.querySelectorAll('.screen');
  const nav          = document.getElementById('bottom-nav');
  const detailFooter = document.getElementById('detail-footer');

  allScreens.forEach(s => {
    if (s.id === id) { s.classList.add('active'); s.classList.remove('slide-out'); }
    else             { s.classList.remove('active'); }
  });

  if (APP_SCREENS.includes(id)) nav.classList.add('visible');
  else                          nav.classList.remove('visible');

  if (detailFooter) detailFooter.style.display = (id === 'screen-detail') ? 'flex' : 'none';
  state.currentScreen = id;

  /* PROBLEM 1: show/hide sidebar + full-screen auth on desktop */
  if (PRE_AUTH_SCREENS.includes(id)) {
    document.body.classList.add('dv-pre-auth');
  } else {
    document.body.classList.remove('dv-pre-auth');
  }
}

function navTo(screenId, btn) {
  /* track previous screen for navBack() */
  if (APP_SCREENS.includes(state.currentScreen)) {
    state.prevScreen = state.currentScreen;
  }
  showScreen(screenId);
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const target = btn || document.querySelector(`.nav-btn[data-screen="${screenId}"]`);
  if (target) target.classList.add('active');
}

/* Navigate back to the previous screen, or fallback if none recorded */
function navBack(fallback) {
  const prev = state.prevScreen;
  const dest = (prev && APP_SCREENS.includes(prev) && prev !== state.currentScreen)
    ? prev
    : (fallback || 'screen-home');
  navTo(dest);
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   FIREBASE AUTH BOOT
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
let _initialAuthResolved = false;

async function loadUserToState(firebaseUser) {
  try {
    const snap = await window.DVDB.doc(`users/${firebaseUser.uid}`).get();
    if (snap.exists) {
      const data  = snap.data();
      const email = firebaseUser.email || data.email || '';
      state.currentUser = { ...data, email };
      state.coins       = isAdminEmail(email) ? Infinity : (data.coins || 0);
      updateCoinDisplay();
      applyUserUI(state.currentUser);
    }
  } catch (e) { /* offline or permission-denied â€” silently ignore */ }
}

function applyUserUI(data) {
  const name   = data.name  || 'DigiVault User';
  const email  = data.email || '';
  const letter = data.avatarLetter || name[0].toUpperCase();

  /* Sidebar */
  const sideAvatar = document.querySelector('.side-avatar');
  const sideName   = document.querySelector('.side-name');
  const sideEmail  = document.querySelector('.side-email');
  if (sideAvatar) sideAvatar.textContent = letter;
  if (sideName)   sideName.textContent   = name;
  if (sideEmail)  sideEmail.textContent  = email;

  /* Inline profile screen */
  const profAvatar = document.querySelector('#screen-profile .profile-avatar');
  const profName   = document.querySelector('#screen-profile .profile-name');
  const profEmail  = document.querySelector('#screen-profile .profile-email');
  const profCoins  = document.getElementById('profile-coins');
  if (profAvatar) profAvatar.textContent = letter;
  if (profName)   profName.textContent   = name;
  if (profEmail)  profEmail.textContent  = email;
  if (profCoins)  profCoins.textContent  = isAdminEmail(email) ? 'Unlimited Coins' : `${(data.coins || 0).toLocaleString()} Coins`;
}

/* â”€â”€ Hash-based deep-link router (reused in two places below) â”€â”€ */
let _hashAlreadyResolved = false; /* P2 fix */

function _resolveHashScreen() {
  /* FIX P2: guard prevents double-call flash (DOMContentLoaded fast-path
     clears the hash; onAuthStateChanged second call would see no hash and
     redirect to screen-home, causing Notifications/Coins flash on desktop) */
  if (_hashAlreadyResolved) return;
  _hashAlreadyResolved = true;
  const hash = window.location.hash;
  if      (hash === '#coins')         showScreen('screen-coins');
  else if (hash === '#notifications') showScreen('screen-notifications');
  else if (hash === '#profile')       showScreen('screen-profile');
  else if (hash === '#settings')      showScreen('screen-settings');
  else if (hash === '#categories')    showScreen('screen-categories');
  else                               showScreen('screen-home');
  history.replaceState(null, '', window.location.pathname);
}

window.addEventListener('DOMContentLoaded', () => {
 buildHomeSections();
  buildCategoryGrid();
  buildCoinsPage();
  buildNotifications();
  loadFeaturedBanner();
  /* Restore menu-button in every inner-topbar's right spacer slot */
  document.querySelectorAll('.inner-topbar').forEach(function(tb) {
    var spacer = tb.querySelector('div[style]');
    if (!spacer) return;
    var btn = document.createElement('button');
    btn.className = 'icon-btn inner-menu-btn';
    btn.addEventListener('click', toggleMenu);
    btn.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="3" y1="12" x2="21" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="3" y1="18" x2="21" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    spacer.replaceWith(btn);
  });

  // If the user was already authenticated in this browser session, jump
  // directly to the target screen *before* Firebase responds.  This
  // eliminates the intro/splash flash when navigating back from any
  // external page (profile.html, our-store.html, buy-coins, etc.).
  if (sessionStorage.getItem('dv_authed') === '1') {
    _resolveHashScreen();
  }

  window.DVAuth.onAuthStateChanged(async user => {
    if (!_initialAuthResolved) {
      _initialAuthResolved = true;
      if (user) {
        sessionStorage.setItem('dv_authed', '1');
        await loadUserToState(user);
        // Handle deep-link hashes from external pages (e.g. index.html#coins).
        // Only call if we haven't already jumped there via the fast-path above.
        _resolveHashScreen();
      } else {
        sessionStorage.removeItem('dv_authed');
        // FIX BUG 1: If the fast-path already showed app content (stale session),
        // redirect immediately — don't wait 2200ms with app content visible.
        // Only delay when no session existed (showing intro animation).
        document.body.classList.add('dv-pre-auth');
        if (_hashAlreadyResolved) {
          // Stale session — app content was briefly shown → redirect immediately
          _hashAlreadyResolved = false;
          showScreen('screen-auth');
        } else {
          // True first visit — intro animation is playing, wait for it
          setTimeout(() => showScreen('screen-auth'), 2200);
        }
      }
      return;
    }
    /* Handle sign-out triggered from another tab */
    if (!user) {
      sessionStorage.removeItem('dv_authed');
      document.body.classList.add('dv-pre-auth');
      if (!PRE_AUTH_SCREENS.includes(state.currentScreen)) showScreen('screen-auth');
    } else {
      loadUserToState(user);
    }
  });
});

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   ONBOARDING
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function initOnboarding() { state.obSlide = 0; updateOnboarding(); }

function obNext() {
  if (state.obSlide < 2) { state.obSlide++; updateOnboarding(); }
  else                   { showScreen('screen-home'); }
}

function updateOnboarding() {
  const track = document.getElementById('onboarding-slides');
  const dots  = document.querySelectorAll('#ob-dots .dot');
  const btn   = document.getElementById('ob-next-btn');
  track.style.transform = `translate3d(-${state.obSlide * 100}%,0,0)`;
  dots.forEach((d, i) => d.classList.toggle('active', i === state.obSlide));
  btn.textContent = state.obSlide === 2 ? 'Enter Marketplace' : 'Next';
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   BANNER SLIDER
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
/* ─── BANNER — admin-controlled ─────────── */
const DEFAULT_BANNER_SLIDES = [
  { imageUrl:'', productId:'', title:'Premium Game Accounts', subtitle:'Top-rated sellers verified', category:'Game Accounts' },
  { imageUrl:'', productId:'', title:'Website Templates', subtitle:'Modern designs from $9', category:'Website Templates' },
  { imageUrl:'', productId:'', title:'Canva Templates', subtitle:'Stunning social media kits', category:'Canva Templates' }
];
const STORE_BANNER_DEFAULT_SLIDES = [
  { imageUrl:'', productId:'', title:'Official Store Picks', subtitle:'Trusted products sold by DigiVault', category:'Game Accounts' },
  { imageUrl:'', productId:'', title:'Fresh Digital Drops', subtitle:'Ready-to-buy products from the official store', category:'Website Templates' },
  { imageUrl:'', productId:'', title:'Fast Delivery Items', subtitle:'Secure digital products in one place', category:'Canva Templates' }
];
const BANNER_STORAGE = {
  home: {
    docPath: 'settings/homeBanner',
    localKey: 'dv_homeBanner',
    defaults: DEFAULT_BANNER_SLIDES,
    legacyDocPath: 'settings/featuredBanner',
    legacyLocalKey: 'dv_featuredBanner',
  },
  store: {
    docPath: 'settings/storeBanner',
    localKey: 'dv_storeBanner',
    defaults: STORE_BANNER_DEFAULT_SLIDES,
  },
};
let _bannerSlides = DEFAULT_BANNER_SLIDES.slice();
let _bannerCount  = 3;
let _bannerTrackId = 'banner-track';
let _bannerDotsId = 'banner-dots';

function _getBannerConfig(type) {
  return BANNER_STORAGE[type] || BANNER_STORAGE.home;
}

function _getLocalBannerSlides(type) {
  const config = _getBannerConfig(type);
  try {
    const raw = localStorage.getItem(config.localKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.slides)) return parsed.slides;
    }

    if (config.legacyLocalKey) {
      const legacyRaw = localStorage.getItem(config.legacyLocalKey);
      if (!legacyRaw) return null;
      const legacyParsed = JSON.parse(legacyRaw);
      return Array.isArray(legacyParsed?.slides) ? legacyParsed.slides : null;
    }

    return null;
  } catch (_) {
    return null;
  }
}

function _normaliseBannerSlide(s, fallback) {
  const base = fallback || {};
  return {
    imageUrl: (s?.imageUrl || base.imageUrl || '').toString(),
    productId: (s?.productId || s?.productID || '').toString(),
    title: (s?.title || base.title || '').toString(),
    subtitle: (s?.subtitle || base.subtitle || '').toString(),
    category: (s?.category || s?.link || base.category || '').toString(),
  };
}

function _getBannerImageUrl(rawUrl) {
  const value = (rawUrl || '').toString().trim();
  if (!value) return '';

  try {
    const parsed = new URL(value);
    const protocol = parsed.protocol.toLowerCase();
    if (protocol !== 'http:' && protocol !== 'https:') return '';
    return parsed.href;
  } catch (_) {
    return '';
  }
}

function startBannerAuto() {
  if (state.bannerTimer) clearInterval(state.bannerTimer);
  state.bannerTimer = setInterval(() => advanceBanner(), 3500);
}
function advanceBanner() {
  state.bannerSlide = (state.bannerSlide + 1) % _bannerCount;
  updateBanner();
}
function updateBanner() {
  const track = document.getElementById(_bannerTrackId);
  const dots  = document.querySelectorAll(`#${_bannerDotsId} .b-dot`);
  if (track) track.style.transform = `translate3d(-${state.bannerSlide * 100}%,0,0)`;
  dots.forEach((d, i) => d.classList.toggle('active', i === state.bannerSlide));
}

function buildBannerHTML(slides, trackId, dotsId, defaults) {
  const track  = document.getElementById(trackId  || 'banner-track');
  const dotsEl = document.getElementById(dotsId   || 'banner-dots');
  if (!track) return;
  const fallbackSlides = defaults || DEFAULT_BANNER_SLIDES;

  const prepared = ((Array.isArray(slides) && slides.length) ? slides : fallbackSlides)
    .slice(0, 3)
    .map((s, i) => _normaliseBannerSlide(s, fallbackSlides[i]));

  _bannerSlides = prepared;
  _bannerCount  = prepared.length || 1;
  state.bannerSlide = 0;
  _bannerTrackId = track.id || (trackId || 'banner-track');
  _bannerDotsId = dotsEl?.id || (dotsId || 'banner-dots');
  const fallbackClasses = ['banner-slide-no-img-1','banner-slide-no-img-2','banner-slide-no-img-3'];

  track.innerHTML = '';

  prepared.forEach((slide, index) => {
    const imageUrl = _getBannerImageUrl(slide.imageUrl);
    const productId = (slide.productId || '').trim();
    const bannerSlide = document.createElement('div');
    bannerSlide.className = `banner-slide${imageUrl ? '' : ` ${fallbackClasses[index % 3]}`}`;

    if (imageUrl) {
      const bg = document.createElement('div');
      bg.className = 'banner-slide-bg-img';
      bg.style.backgroundImage = `url("${imageUrl}")`;
      bannerSlide.appendChild(bg);

      const overlay = document.createElement('div');
      overlay.className = 'banner-slide-overlay';
      bannerSlide.appendChild(overlay);
    }

    const content = document.createElement('div');
    content.className = 'banner-content';

    const tag = document.createElement('span');
    tag.className = 'banner-tag';
    tag.textContent = (slide.category || '').trim();
    content.appendChild(tag);

    const title = document.createElement('h3');
    title.textContent = slide.title || '';
    content.appendChild(title);

    const subtitle = document.createElement('p');
    subtitle.textContent = slide.subtitle || '';
    content.appendChild(subtitle);

    const button = document.createElement('button');
    button.className = 'banner-btn';
    button.type = 'button';
    button.textContent = 'Get Now';

    if (productId) {
      button.addEventListener('click', () => {
        window.location.href = `product-view.html?id=${encodeURIComponent(productId)}`;
      });
    } else {
      button.disabled = true;
      button.setAttribute('aria-disabled', 'true');
    }

    content.appendChild(button);
    bannerSlide.appendChild(content);
    track.appendChild(bannerSlide);
  });

  if (dotsEl) {
    dotsEl.innerHTML = '';
    prepared.forEach((_, index) => {
      const dot = document.createElement('span');
      dot.className = `b-dot${index === 0 ? ' active' : ''}`;
      dotsEl.appendChild(dot);
    });
  }

  if (state.bannerTimer) clearInterval(state.bannerTimer);
  startBannerAuto();
}

async function loadFeaturedBanner(trackId, dotsId, type) {
  const config = _getBannerConfig(type);
  const defaults = config.defaults || DEFAULT_BANNER_SLIDES;
  const localSlides = _getLocalBannerSlides(type);
  try {
    if (!window.DVDB) {
      buildBannerHTML(localSlides || defaults, trackId, dotsId, defaults);
      return;
    }

    const snap = await window.DVDB.doc(config.docPath).get();
    let firestoreSlides = (snap.exists && snap.data() && Array.isArray(snap.data().slides) && snap.data().slides.length)
      ? snap.data().slides
      : null;

    if (!firestoreSlides && config.legacyDocPath) {
      const legacySnap = await window.DVDB.doc(config.legacyDocPath).get();
      firestoreSlides = (legacySnap.exists && legacySnap.data() && Array.isArray(legacySnap.data().slides) && legacySnap.data().slides.length)
        ? legacySnap.data().slides
        : null;
    }

    const slides = (firestoreSlides && firestoreSlides.length)
      ? firestoreSlides
      : (localSlides || defaults);

    buildBannerHTML(slides, trackId, dotsId, defaults);

    try {
      localStorage.setItem(config.localKey, JSON.stringify({ slides }));
      if (config.legacyLocalKey) {
        localStorage.setItem(config.legacyLocalKey, JSON.stringify({ slides }));
      }
    } catch (_) { }
  } catch(_) {
    buildBannerHTML(localSlides || defaults, trackId, dotsId, defaults);
  }
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   FIRESTORE PRODUCTS CACHE
   Single fetch, shared by all listing views.
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
let _fsProducts = null;  // null = not yet fetched
let _fsProductsPromise = null;
const DV_PRODUCTS_CACHE_KEY = 'products:list:v2';
const DV_PRODUCTS_CACHE_AGE = 2 * 60 * 1000;

function _isRenderableMediaUrl(value) {
  const url = typeof value === 'string' ? value.trim() : '';
  return /^(https?:|data:|blob:|\/)/i.test(url);
}

function _inferProductMediaType(url, explicitType) {
  const hint = (explicitType || '').toString().toLowerCase();
  if (hint.includes('video')) return 'video';
  if (hint.includes('image')) return 'image';
  const cleanUrl = (url || '').split('?')[0].toLowerCase();
  return /\.(mp4|webm|ogg|mov|m4v|m3u8)$/i.test(cleanUrl) ? 'video' : 'image';
}

function _normaliseProductMediaEntry(entry, fallbackType) {
  if (!entry) return null;

  let url = '';
  let thumbUrl = '';
  let explicitType = fallbackType || '';

  if (typeof entry === 'string') {
    url = entry.trim();
  } else if (typeof entry === 'object') {
    explicitType =
      entry.type ||
      entry.kind ||
      entry.mediaType ||
      entry.mimeType ||
      entry.contentType ||
      fallbackType ||
      '';
    url = (
      entry.url ||
      entry.src ||
      entry.downloadURL ||
      entry.downloadUrl ||
      entry.secure_url ||
      entry.imageUrl ||
      entry.videoUrl ||
      entry.mediaUrl ||
      entry.fileUrl ||
      ''
    ).toString().trim();
    thumbUrl = (
      entry.thumbnailUrl ||
      entry.thumbUrl ||
      entry.poster ||
      entry.posterUrl ||
      entry.previewUrl ||
      ''
    ).toString().trim();
  }

  if (!_isRenderableMediaUrl(url)) return null;

  return {
    type: _inferProductMediaType(url, explicitType),
    url,
    thumbUrl: _isRenderableMediaUrl(thumbUrl) ? thumbUrl : url,
  };
}

function _collectProductImageUrls(data) {
  const imageUrls = [];
  const imageThumbs = [];
  const videoUrls = [];
  const seen = new Set();

  function addEntry(entry, fallbackType) {
    const item = _normaliseProductMediaEntry(entry, fallbackType);
    if (!item) return;
    const key = `${item.type}:${item.url}`;
    if (seen.has(key)) return;
    seen.add(key);
    if (item.type === 'video') videoUrls.push(item.url);
    else {
      imageUrls.push(item.url);
      imageThumbs.push(item.thumbUrl || item.url);
    }
  }

  function addSource(source, fallbackType) {
    if (!source) return;
    if (Array.isArray(source)) {
      source.forEach(item => addEntry(item, fallbackType));
      return;
    }
    addEntry(source, fallbackType);
  }

  addSource(data.images, 'image');
  addSource(data.imageUrls, 'image');
  addSource(data.gallery, '');
  addSource(data.media, '');
  addSource(data.mediaItems, '');
  addSource(data.assets, '');
  addSource(data.photos, 'image');
  addSource(data.files, '');

  addSource(data.image, 'image');
  addSource(data.imageUrl, 'image');
  addSource(data.coverImage, 'image');
  addSource(data.coverUrl, 'image');
  addSource(data.thumbnail, 'image');

  addSource(data.video, 'video');
  addSource(data.videoUrl, 'video');
  addSource(data.videoURL, 'video');
  addSource(data.videoSrc, 'video');
  addSource(data.previewVideo, 'video');

  return {
    images: imageUrls.slice(0, 4),
    imageThumbs: imageThumbs.slice(0, 4),
    video: videoUrls[0] || '',
  };
}

function _getPrimaryProductImage(data) {
  if (!data) return '';
  if (typeof data.primaryThumb === 'string' && data.primaryThumb.trim()) return data.primaryThumb.trim();
  if (typeof data.thumbnail === 'string' && data.thumbnail.trim()) return data.thumbnail.trim();
  if (Array.isArray(data.imageThumbnails) && data.imageThumbnails[0]) return data.imageThumbnails[0];
  if (typeof data.primaryImage === 'string' && data.primaryImage.trim()) return data.primaryImage.trim();
  const media = _collectProductImageUrls(data);
  return media.imageThumbs[0] || media.images[0] || '';
}

/* Normalise Firestore doc â†’ uniform product shape */
function _normaliseProduct(data, id) {
  const rawPrice = data.priceDisplay || data.price || '';
  const parsedPrice = Number(String(rawPrice).replace(/[^\d.]/g, ''));
  const priceDisplay = (typeof rawPrice === 'string' && rawPrice.trim())
    ? rawPrice
    : (Number.isFinite(parsedPrice) ? `$${parsedPrice.toFixed(2)}` : '$0.00');
  const statusRaw = (data.status || 'live').toString().toLowerCase();
  const status = ['live', 'pending', 'sold', 'deleted'].includes(statusRaw) ? statusRaw : 'live';
  const media = _collectProductImageUrls(data);
  return {
    ...data,
    id,
    firestoreId: id,
    /* field-name aliases published by post.html */
    sub:    data.category     || data.sub    || 'Other Digital',
    price:  priceDisplay,
    priceDisplay,
    desc:   data.description  || data.desc   || '',
    seller: data.ownerName    || data.seller  || '',
    emoji:  data.emoji        || '📦',
    images: media.images,
    imageUrls: media.images,
    imageThumbnails: media.imageThumbs,
    primaryThumb: media.imageThumbs[0] || '',
    primaryImage: media.imageThumbs[0] || media.images[0] || '',
    thumbnail: data.thumbnail || media.imageThumbs[0] || media.images[0] || '',
    video: media.video || data.video || data.videoUrl || '',
    videoUrl: media.video || data.videoUrl || data.video || '',
    status,
  };
}

async function fetchAllFSProducts() {
  if (_fsProducts !== null) return _fsProducts;

  const cached = window.DVPerf && window.DVPerf.readCache
    ? window.DVPerf.readCache(DV_PRODUCTS_CACHE_KEY, DV_PRODUCTS_CACHE_AGE)
    : null;
  if (Array.isArray(cached) && cached.length) {
    _fsProducts = cached.map(item => _normaliseProduct(item, item.firestoreId || item.id));
    return _fsProducts;
  }

  if (_fsProductsPromise) return _fsProductsPromise;

  _fsProductsPromise = (async () => {
    try {
      const qs = await window.DVDB
        .collection('products')
        .orderBy('createdAt', 'desc')
        .limit(36)
        .get();

      if (qs.empty) {
        _fsProducts = [...PRODUCTS];
      } else {
        _fsProducts = qs.docs.map(doc => _normaliseProduct(doc.data(), doc.id));
        if (window.DVPerf && window.DVPerf.writeCache) {
          window.DVPerf.writeCache(DV_PRODUCTS_CACHE_KEY, _fsProducts);
        }
      }
    } catch (e) {
      _fsProducts = [...PRODUCTS];
    } finally {
      _fsProductsPromise = null;
    }
    return _fsProducts;
  })();

  return _fsProductsPromise;
}

/* Invalidate cache so next open re-fetches (call after publishing a post) */
function invalidateFSCache() {
  _fsProducts = null;
  _fsProductsPromise = null;
  if (window.DVPerf && window.DVPerf.clearCache) {
    window.DVPerf.clearCache(DV_PRODUCTS_CACHE_KEY);
  }
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   HOME SECTIONS â€” loads real listings first
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
async function buildHomeSections() {
  const pop = document.getElementById('popular-products');
  const lat = document.getElementById('latest-products');

  /* Show lightweight skeleton cards while loading */
  const skelCard = `<div class="product-card" style="opacity:.3;pointer-events:none;min-width:145px;">
    <div class="product-card-img" style="background:#f0f0f5;"></div>
    <div class="product-card-body">
      <div style="height:11px;background:#e8e8ee;border-radius:6px;margin-bottom:6px;"></div>
      <div style="height:9px;background:#e8e8ee;border-radius:6px;width:55%;"></div>
    </div>
  </div>`;
  if (pop) pop.innerHTML = skelCard.repeat(4);
  if (lat) lat.innerHTML = skelCard.repeat(4);

  const products = (await fetchAllFSProducts()).filter(p => !isAdminProduct(p) && !isDeletedProduct(p));

  /* Popular Now â€” first 6 from the ordered set */
  if (pop) {
    pop.innerHTML = '';
    const frag = document.createDocumentFragment();
    products.slice(0, 6).forEach(p => frag.appendChild(makeProductCard(p)));
    pop.appendChild(frag);
  }

  /* Latest Products â€” same ordered-by-date set, newest first */
  if (lat) {
    lat.innerHTML = '';
    const frag = document.createDocumentFragment();
    products.slice(0, 6).forEach(p => frag.appendChild(makeProductCard(p)));
    lat.appendChild(frag);
  }
}

/* â”€â”€â”€ Product Card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function makeProductCard(p) {
  const card   = document.createElement('div');
  card.className = 'product-card';
  if (isSoldProduct(p)) card.classList.add('is-sold');
  const primaryImage = _getPrimaryProductImage(p);
  const imgHtml = primaryImage
    ? `<img src="${primaryImage}" style="width:100%;height:100%;object-fit:cover;" alt="" loading="lazy" decoding="async" fetchpriority="low" draggable="false">`
    : `<span>${p.emoji || '📦'}</span>`;
  const soldBadge = isSoldProduct(p) ? `<div class="product-card-sold-badge">Sold</div>` : '';
  card.innerHTML = `
    <div class="product-card-img" style="background:${cardBg(p.sub || p.category)}">${imgHtml}${soldBadge}</div>
    <div class="product-card-body">
      <div class="product-card-title">${p.title}</div>
      <div class="product-card-sub">${p.seller || p.ownerName || ''}</div>
      <div class="product-card-price">${p.priceDisplay || p.price || ''}</div>
    </div>
  `;
  card.addEventListener('click', () => openProduct(p, state.currentScreen));
  return card;
}

function cardBg(sub) {
  const map = {
    'Game Accounts':     '#eef2ff',
    'Website Templates': '#eff6ff',
    'Canva Templates':   '#fdf4ff',
    'Other Digital':     '#f0f9ff',
  };
  return map[sub] || '#f5f5f7';
}

function filterChip(chip, cat) {
  document.querySelectorAll('.cat-chip').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
  openCategory(cat);
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   CATEGORIES
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function buildCategoryGrid() {
  const grid = document.getElementById('cat-grid');
  if (!grid) return;
  CATEGORIES.forEach(cat => {
    const card = document.createElement('div');
    card.className = 'cat-grid-card';
    card.dataset.catName = cat.name;
    card.innerHTML = `
      <div class="cat-grid-img" style="background:${cat.color}">${cat.emoji}</div>
      <div class="cat-grid-label"><h4>${cat.name}</h4><span class="cat-dyn-count">...</span></div>
    `;
    card.addEventListener('click', () => openCategory(cat.name));
    grid.appendChild(card);
  });
  // Load real counts from Firestore asynchronously
  fetchAllFSProducts().then(products => {
    const live = products.filter(p => !isAdminProduct(p) && !isDeletedProduct(p));
    CATEGORIES.forEach(cat => {
      const count = live.filter(p => (p.sub || p.category || '') === cat.name).length;
      const els = grid.querySelectorAll(`[data-cat-name="${cat.name}"] .cat-dyn-count`);
      els.forEach(el => { el.textContent = count + ' Products'; });
    });
  }).catch(() => {
    grid.querySelectorAll('.cat-dyn-count').forEach(el => { el.textContent = ''; });
  });
}

function openCategory(name) {
  state.prevScreen = state.currentScreen;
  state.currentCategory = name;
  document.getElementById('subcat-title').textContent = name;
  const list = document.getElementById('subcat-list');
  list.innerHTML = '';

  if (name === 'Game Accounts') {
    // Image card layout for game subcategories
    list.className = 'subcat-list game-subcat-grid';
    (SUBCATEGORIES[name] || []).forEach(sub => {
      const card = document.createElement('div');
      card.className = 'game-subcat-card';
      card.innerHTML = `
        <img src="${sub.img}" alt="${sub.name}" onerror="this.style.display='none';this.parentElement.style.background='#1a1a2e';">
        <div class="game-subcat-overlay"></div>
        <div class="game-subcat-label">
          <div class="game-subcat-name">${sub.name}</div>
        </div>
      `;
      card.addEventListener('click', () => openSubcat(name, sub.name));
      list.appendChild(card);
    });
  } else {
    // Default list layout
    list.className = 'subcat-list';
    (SUBCATEGORIES[name] || []).forEach(sub => {
      const item = document.createElement('div');
      item.className = 'subcat-item';
      item.innerHTML = `
        <div class="subcat-emoji">${sub.emoji}</div>
        <div class="subcat-info"><div class="subcat-name">${sub.name}</div></div>
        <svg class="subcat-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      `;
      item.addEventListener('click', () => openSubcat(name, sub.name));
      list.appendChild(item);
    });
  }
  showScreen('screen-subcategories');
}

function openSubcat(cat, subcat) { state.currentSubcat = subcat; showCategoryProducts(cat, subcat); }

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   PRODUCT LIST â€” async, loads from Firestore
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
async function showCategoryProducts(cat, subcat) {
  /* Determine display title */
  let title;
  if      (cat === 'popular') title = 'Popular Now';
  else if (cat === 'latest')  title = 'Latest Products';
  else                        title = subcat || cat;

  document.getElementById('prod-list-title').textContent = title;

  const grid = document.getElementById('product-grid');
  grid.innerHTML = '<p style="text-align:center;color:#aaa;padding:48px 0 32px;font-size:14px;">Loadingâ€¦</p>';

  /* Wire up back button before showing screen */
  const backBtn = document.getElementById('prod-back-btn');
  backBtn.onclick = () => {
    if (subcat) showScreen('screen-subcategories');
    else if (cat === 'popular' || cat === 'latest') showScreen('screen-home');
    else showScreen(state.currentScreen === 'screen-home' ? 'screen-home' : 'screen-categories');
  };
  showScreen('screen-products');

  const products = (await fetchAllFSProducts()).filter(p => !isAdminProduct(p) && !isDeletedProduct(p));
  let filtered;

  if (cat === 'popular' || cat === 'latest') {
    /* Both views show newest 8 */
    filtered = products.slice(0, 8);
  } else if (subcat) {
    /* Category + subcategory: filter by category first, then try keyword match */
    const catItems = products.filter(p => (p.sub || p.category || '') === cat);
    const kw       = subcat.toLowerCase();
    const refined  = catItems.filter(p => p.title.toLowerCase().includes(kw));
    filtered = refined.length ? refined : catItems;
  } else {
    /* Category only */
    filtered = products.filter(p => (p.sub || p.category || '') === cat);
  }

  grid.innerHTML = '';
  if (filtered.length === 0) {
    grid.innerHTML = '<p style="text-align:center;color:#aaa;padding:48px 0 32px;font-size:14px;">No products found.</p>';
    return;
  }
  /* PROBLEM 3 FIX: store raw list for sort/filter, populate location dropdown, then render */
  _prodRawList = filtered;
  populateLocationFilter(filtered);
  renderProdGrid(filtered);
}

/* ══════════════════════════════════════════════
   PROBLEM 3 — PRODUCT LIST SORT / FILTER
   _prodRawList holds the full unfiltered set so
   the sort bar can re-render without re-fetching.
══════════════════════════════════════════════ */
let _prodRawList   = [];
let _prodSortMode  = 'default';

function renderProdGrid(list) {
  const grid = document.getElementById('product-grid');
  if (!grid) return;
  grid.innerHTML = '';
  if (list.length === 0) {
    grid.innerHTML = '<p style="text-align:center;color:#aaa;padding:48px 0 32px;font-size:14px;">No products found.</p>';
    return;
  }
  const frag = document.createDocumentFragment();
  list.forEach(p => {
    const c = makeProductCard(p);
    c.style.minWidth = 'unset';
    frag.appendChild(c);
  });
  grid.appendChild(frag);
}

function setProdSort(mode, btn) {
  _prodSortMode = mode;
  document.querySelectorAll('.prod-sort-btn').forEach(b => {
    b.style.cssText = 'flex-shrink:0;padding:7px 12px;border-radius:20px;border:1.5px solid #e5e5ea;background:#fff;font-size:12px;font-weight:500;cursor:pointer;color:#555;';
  });
  if (btn) btn.style.cssText = 'flex-shrink:0;padding:7px 12px;border-radius:20px;border:1.5px solid #0a0a0f;background:#0a0a0f;font-size:12px;font-weight:500;cursor:pointer;color:#fff;';
  applyProdFilters();
}

/* Called by the new price-sort dropdown in screen-products */
function setProdSortFromSelect(sel) {
  _prodSortMode = sel.value || 'default';
  applyProdFilters();
}

function applyProdFilters() {
  const kw   = ((document.getElementById('prod-search')    || {}).value || '').toLowerCase().trim();
  const minP = parseFloat((document.getElementById('prod-price-min') || {}).value || '') || 0;
  const maxP = parseFloat((document.getElementById('prod-price-max') || {}).value || '') || Infinity;
  const loc  = ((document.getElementById('prod-location')  || {}).value || '').toLowerCase().trim();

  const parseP = p => parseFloat((p.priceDisplay || p.price || '0').replace(/[^\d.]/g,'')) || 0;
  let list = [..._prodRawList];

  if (kw)           list = list.filter(p =>
    (p.title    || '').toLowerCase().includes(kw) ||
    (p.seller   || '').toLowerCase().includes(kw) ||
    (p.sub      || '').toLowerCase().includes(kw)
  );
  if (minP > 0)     list = list.filter(p => parseP(p) >= minP);
  if (maxP < Infinity) list = list.filter(p => parseP(p) <= maxP);
  if (loc)          list = list.filter(p => (p.location || '').toLowerCase().includes(loc));

  if (_prodSortMode === 'asc')  list.sort((a,b) => parseP(a) - parseP(b));
  if (_prodSortMode === 'desc') list.sort((a,b) => parseP(b) - parseP(a));
  renderProdGrid(list);
}

/* Populate the location <select> with fixed Iraqi cities */
const DV_LOCATIONS = ['Erbil','Sulaimaniyah','Duhok','Kirkuk','Halabja','Baghdad','Basra'];
function populateLocationFilter(products) {
  const sel = document.getElementById('prod-location');
  if (!sel) return;
  const current = sel.value;
  sel.innerHTML = '<option value="">All Locations</option>';
  DV_LOCATIONS.forEach(loc => {
    const opt = document.createElement('option');
    opt.value = loc;
    opt.textContent = loc;
    sel.appendChild(opt);
  });
  if (current && DV_LOCATIONS.includes(current)) sel.value = current;
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   SEARCH â€” filter cached products by keyword
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
async function searchProducts(query) {
  if (!query || !query.trim()) return;
  const kw       = query.trim().toLowerCase();
  const products = (await fetchAllFSProducts()).filter(p => !isAdminProduct(p) && !isDeletedProduct(p));
  const results  = products.filter(p =>
    p.title.toLowerCase().includes(kw) ||
    (p.sub    || '').toLowerCase().includes(kw) ||
    (p.seller || '').toLowerCase().includes(kw) ||
    (p.desc   || '').toLowerCase().includes(kw)
  );

  document.getElementById('prod-list-title').textContent = `Results for "${query}"`;
  const grid = document.getElementById('product-grid');
  grid.innerHTML = '';

  /* PROBLEM 3: store raw search results so sort bar still works */
  _prodRawList = results;
  populateLocationFilter(results);
  if (results.length === 0) {
    grid.innerHTML = '<p style="text-align:center;color:#aaa;padding:48px 0 32px;font-size:14px;">No results found.</p>';
  } else {
    renderProdGrid(results);
  }

  const backBtn = document.getElementById('prod-back-btn');
  if (backBtn) backBtn.onclick = () => showScreen('screen-home');
  showScreen('screen-products');
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   PRODUCT DETAIL
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
async function openProduct(p, fromScreen) {
  const origin = fromScreen || state.currentScreen;
  let product = { ...p };
  const docId = product.firestoreId || (typeof product.id === 'string' ? product.id : '');
  if (docId && window.DVDB && (!product.contact || !product.contact.value) && !product.desc) {
    try {
      const snap = await window.DVDB.collection('products').doc(docId).get();
      if (snap.exists) {
        product = _normaliseProduct(snap.data(), snap.id);
      }
    } catch (_) {}
  }

  state.currentProduct = product;
  try { localStorage.setItem('dv_product', JSON.stringify(product)); } catch (e) {}

  document.getElementById('detail-title').textContent          = product.title;
  document.getElementById('detail-subtitle').textContent       = product.sub || product.category || '';
  document.getElementById('detail-price').textContent          = product.priceDisplay || product.price || '';
  document.getElementById('detail-desc').textContent           = product.desc || product.description || '';
  document.getElementById('detail-seller-name').textContent    = product.seller || product.ownerName || '';
  document.getElementById('detail-reviews').textContent        = product.reviews ? `(${product.reviews} Reviews)` : '';
  document.getElementById('detail-img-placeholder').textContent = product.emoji || '📦';

  const av = document.getElementById('detail-seller-avatar');
  av.textContent = (product.seller || product.ownerName || 'S')[0].toUpperCase();

  const sold = isSoldProduct(product);
  const statusBadge = document.getElementById('detail-status-badge');
  const actionBtn = document.getElementById('detail-action-btn');
  if (statusBadge) {
    statusBadge.textContent = sold ? 'Sold' : 'Available';
    statusBadge.classList.toggle('sold', sold);
  }
  if (actionBtn) {
    if (sold) {
      actionBtn.textContent = 'Item Sold';
      actionBtn.classList.add('disabled');
    } else {
      actionBtn.textContent = 'Contact Seller';
      actionBtn.classList.remove('disabled');
    }
  }

  document.getElementById('detail-back-btn').onclick = () => showScreen(origin);
  const targetId = product.firestoreId || (typeof product.id === 'string' ? product.id : '');
  const targetUrl = targetId
    ? `product-view.html?id=${encodeURIComponent(targetId)}`
    : 'product-view.html';
  window.location.href = targetUrl;
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   COINS â€” writes increment to Firestore
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function buildCoinsPage() {
  const container = document.getElementById('coins-packages');
  if (!container) return;
  COIN_PACKAGES.forEach(pkg => {
    const el = document.createElement('div');
    el.className = 'coin-pkg';
    el.innerHTML = `
<div class="coin-pkg-icon">🪙</div>
      <div class="coin-pkg-info">
        <div class="coin-pkg-name">${pkg.coins.toLocaleString()} Coins ${pkg.bonus ? `<span style="color:var(--gold);font-size:11px;">${pkg.bonus}</span>` : ''}</div>
        <div class="coin-pkg-desc">${pkg.label}</div>
      </div>
      <div class="coin-pkg-price">${pkg.price}</div>
    `;
    el.addEventListener('click', () => openCoinModal(pkg));
    container.appendChild(el);
  });
}

function openCoinModal(pkg) {
  state.pendingCoinPkg = pkg;
  document.getElementById('coin-modal-title').textContent  = `Buy ${pkg.coins.toLocaleString()} Coins`;
  document.getElementById('coin-modal-desc').textContent   = `${pkg.label} â€” ${pkg.price}`;
  document.getElementById('coin-modal-amount').textContent = pkg.coins.toLocaleString();
  document.getElementById('coin-modal').classList.add('active');
}

async function buyCoinPackage() {
  if (!state.pendingCoinPkg) return;
  const pkg  = state.pendingCoinPkg;
  const user = window.DVAuth.currentUser;

  if (user && !isAdminEmail(user.email || '')) {
    try {
      await window.DVDB.doc(`users/${user.uid}`).update({
        coins: firebase.firestore.FieldValue.increment(pkg.coins),
      });
    } catch (e) { /* silent */ }
  }

  if (state.coins !== Infinity) state.coins += pkg.coins;
  updateCoinDisplay();
  if (state.currentUser) state.currentUser.coins = state.coins;
  document.getElementById('coin-modal').classList.remove('active');
showToast(`🪙 ${pkg.coins.toLocaleString()} Coins added to your wallet!`);
  state.pendingCoinPkg = null;
}

function updateCoinDisplay() {
  const c    = state.coins;
  const els  = ['coin-count', 'coins-balance-display', 'profile-coins'];
  const pretty = (c === Infinity) ? 'Unlimited' : c.toLocaleString();
  const vals = [pretty, `${pretty} Coins`, `${pretty} Coins`];
  els.forEach((id, i) => { const el = document.getElementById(id); if (el) el.textContent = vals[i]; });
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   NOTIFICATIONS
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function buildNotifications() {
  const list = document.getElementById('notif-list');
  if (!list) return;
  NOTIFICATIONS.forEach(n => {
    const el = document.createElement('div');
    el.className = 'notif-item';
    el.innerHTML = `
      <div class="notif-dot ${n.read ? 'read' : 'unread'}"></div>
      <div class="notif-text">
        <div class="notif-title">${n.title}</div>
        <div class="notif-msg">${n.msg}</div>
        <div class="notif-time">${n.time}</div>
      </div>
    `;
    list.appendChild(el);
  });
}

/* ══════════════════════════════════════════════
   PROBLEM 4 — SETTINGS PAGE FUNCTIONS
   Firebase email / password change with reauth
══════════════════════════════════════════════ */

/* Pending action to retry after reauthentication */
let _pendingAuthAction = null; // { type: 'email'|'password', value: string }

function _showReauthSection(triggerErrEl, hint) {
  if (triggerErrEl) {
    triggerErrEl.style.color = '#f59e0b';
    triggerErrEl.textContent = hint || 'Please confirm your current password to continue.';
  }
  const sec = document.getElementById('settings-reauth-section');
  if (sec) {
    sec.style.display = 'block';
    sec.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    const inp = document.getElementById('settings-current-pass');
    if (inp) inp.focus();
  }
}

function _hideReauthSection() {
  const sec = document.getElementById('settings-reauth-section');
  if (sec) sec.style.display = 'none';
  const inp = document.getElementById('settings-current-pass');
  if (inp) inp.value = '';
  const err = document.getElementById('settings-reauth-err');
  if (err) err.textContent = '';
  _pendingAuthAction = null;
}

async function doChangeEmail() {
  const el  = document.getElementById('settings-email');
  const err = document.getElementById('settings-email-err');
  const val = (el?.value || '').trim();
  if (!val) { if (err) { err.style.color='#ef4444'; err.textContent='Enter a new email address.'; } return; }
  /* basic format check */
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    if (err) { err.style.color='#ef4444'; err.textContent='Enter a valid email address.'; }
    return;
  }
  if (err) err.textContent = '';
  _hideReauthSection();

  const btn = document.getElementById('settings-email-btn');
  if (btn) { btn.disabled = true; btn.textContent = '…'; }

  try {
    const user = window.DVAuth.currentUser;
    if (!user) throw new Error('Not logged in.');
    await user.updateEmail(val);
    /* Mirror the new email in Firestore */
    try { await window.DVDB.doc('users/' + user.uid).update({ email: val.toLowerCase() }); } catch(_) {}
    if (state.currentUser) state.currentUser.email = val;
    if (err) { err.style.color='#22c55e'; err.textContent='Email updated successfully!'; }
    if (el) el.value = '';
  } catch(e) {
    if (e.code === 'auth/requires-recent-login') {
      _pendingAuthAction = { type: 'email', value: val };
      _showReauthSection(err, 'Security check: confirm your current password to change email.');
    } else if (e.code === 'auth/email-already-in-use') {
      if (err) { err.style.color='#ef4444'; err.textContent='That email is already in use.'; }
    } else {
      if (err) { err.style.color='#ef4444'; err.textContent = e.message || 'Update failed.'; }
    }
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Update Email'; }
  }
}

async function doChangePassword() {
  const el  = document.getElementById('settings-pass');
  const err = document.getElementById('settings-pass-err');
  const val = (el?.value || '');
  if (val.length < 6) { if (err) { err.style.color='#ef4444'; err.textContent='Minimum 6 characters.'; } return; }
  if (err) err.textContent = '';
  _hideReauthSection();

  const btn = document.getElementById('settings-pass-btn');
  if (btn) { btn.disabled = true; btn.textContent = '…'; }

  try {
    const user = window.DVAuth.currentUser;
    if (!user) throw new Error('Not logged in.');
    await user.updatePassword(val);
    if (err) { err.style.color='#22c55e'; err.textContent='Password updated successfully!'; }
    if (el) el.value = '';
  } catch(e) {
    if (e.code === 'auth/requires-recent-login') {
      _pendingAuthAction = { type: 'password', value: val };
      _showReauthSection(err, 'Security check: confirm your current password to change it.');
    } else {
      if (err) { err.style.color='#ef4444'; err.textContent = e.message || 'Update failed.'; }
    }
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Update Password'; }
  }
}

/* Called when user submits current password in the reauth section */
async function doReauthAndRetry() {
  const inp    = document.getElementById('settings-current-pass');
  const err    = document.getElementById('settings-reauth-err');
  const retryBtn = document.getElementById('settings-reauth-btn');
  const currentPass = (inp?.value || '').trim();
  if (!currentPass) { if (err) { err.style.color='#ef4444'; err.textContent='Enter your current password.'; } return; }
  if (err) err.textContent = '';
  if (retryBtn) { retryBtn.disabled = true; retryBtn.textContent = '…'; }

  try {
    const user = window.DVAuth.currentUser;
    if (!user) throw new Error('Not logged in.');
    const cred = firebase.auth.EmailAuthProvider.credential(user.email, currentPass);
    await user.reauthenticateWithCredential(cred);

    /* Reauthentication succeeded — retry the original pending action */
    if (_pendingAuthAction) {
      const action = _pendingAuthAction;
      _hideReauthSection();
      if (action.type === 'email') {
        await user.updateEmail(action.value);
        try { await window.DVDB.doc('users/' + user.uid).update({ email: action.value.toLowerCase() }); } catch(_) {}
        const emailErr = document.getElementById('settings-email-err');
        if (emailErr) { emailErr.style.color='#22c55e'; emailErr.textContent='Email updated successfully!'; }
        const emailEl = document.getElementById('settings-email');
        if (emailEl) emailEl.value = '';
      } else if (action.type === 'password') {
        await user.updatePassword(action.value);
        const passErr = document.getElementById('settings-pass-err');
        if (passErr) { passErr.style.color='#22c55e'; passErr.textContent='Password updated successfully!'; }
        const passEl = document.getElementById('settings-pass');
        if (passEl) passEl.value = '';
      }
    }
  } catch(e) {
    if (err) {
      err.style.color = '#ef4444';
      err.textContent = (e.code === 'auth/wrong-password' || e.code === 'auth/invalid-credential')
        ? 'Incorrect password. Please try again.'
        : (e.message || 'Verification failed.');
    }
  } finally {
    if (retryBtn) { retryBtn.disabled = false; retryBtn.textContent = 'Verify & Apply'; }
  }
}

function toggleDarkMode(btn) {
  document.body.classList.toggle('dv-dark');
  const isDark = document.body.classList.contains('dv-dark');
  /* Toggle the pill button's 'on' class for the CSS animation */
  const pill = btn || document.getElementById('dark-mode-toggle');
  if (pill) pill.classList.toggle('on', isDark);
  try { localStorage.setItem('dv_theme', isDark ? 'dark' : 'light'); } catch(_) {}
}

/* Apply saved theme on first load */
(function() {
  try {
    if (localStorage.getItem('dv_theme') === 'dark') {
      document.body.classList.add('dv-dark');
      /* Re-apply pill state after DOM is ready */
      document.addEventListener('DOMContentLoaded', function() {
        const pill = document.getElementById('dark-mode-toggle');
        if (pill) pill.classList.add('on');
      });
    }
  } catch(_) {}
})();

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   SIDE MENU / MODALS / UTILS
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function toggleMenu() {
  document.getElementById('side-menu').classList.toggle('open');
  document.getElementById('side-overlay').classList.toggle('open');
}

function handleDetailAction() {
  if (!state.currentProduct || isSoldProduct(state.currentProduct)) return;
  showContactModal();
}
function showContactModal() {
  if (!state.currentProduct) return;
  const contact = state.currentProduct.contact || {};
  const platform = (contact.platform || 'other').toString();
  const value = (contact.value || '').toString().trim() || 'Not provided';
  const fallbackLabels = {
    phone: 'Phone Number',
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    facebook: 'Facebook',
    instagram: 'Instagram',
    discord: 'Discord',
    other: 'Other Link',
  };
  const meta = (typeof PLATFORM_META !== 'undefined' && PLATFORM_META[platform])
    ? PLATFORM_META[platform]
    : { label: fallbackLabels[platform] || 'Contact' };

  const labelEl = document.getElementById('contact-platform-label');
  const valueEl = document.getElementById('contact-platform-value');
  if (labelEl) labelEl.textContent = meta.label || 'Contact';
  if (valueEl) valueEl.value = value;
  document.getElementById('contact-modal').classList.add('active');
}
function copyDetailContact() {
  const input = document.getElementById('contact-platform-value');
  if (!input) return;
  const val = (input.value || '').trim();
  if (!val) return;
  navigator.clipboard.writeText(val).then(() => showToast('Contact copied')).catch(() => {});
}
function closeModal(e) { if (e.target === e.currentTarget) e.currentTarget.classList.remove('active'); }

function togglePass(inputId, btn) {
  const inp = document.getElementById(inputId);
  if (!inp) return;
  inp.type = inp.type === 'password' ? 'text' : 'password';
  btn.style.color = inp.type === 'text' ? 'var(--text-primary)' : 'var(--text-muted)';
}

function showToast(msg) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const t = document.createElement('div');
  t.className  = 'toast';
  t.textContent = msg;
  t.style.cssText = `
    position:fixed;bottom:90px;left:50%;transform:translateX(-50%);
    background:#0f0f0f;color:#fff;padding:12px 22px;
    border-radius:50px;font-size:13px;font-weight:500;
    z-index:9999;white-space:nowrap;
    box-shadow:0 8px 24px rgba(0,0,0,.3);
    animation:toast-in .3s ease;font-family:var(--font-body);
  `;
  if (!document.getElementById('toast-style')) {
    const s = document.createElement('style');
    s.id = 'toast-style';
    s.textContent = '@keyframes toast-in{from{opacity:0;transform:translateX(-50%) translateY(10px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}';
    document.head.appendChild(s);
  }
  document.body.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 300); }, 3000);
}

/* â”€â”€â”€ Banner touch swipe â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
(function () {
  let startX = 0;

  document.addEventListener('DOMContentLoaded', () => {
    const track = document.getElementById('banner-track');
    if (!track) return;

    track.addEventListener('touchstart', e => {
      startX = e.touches[0].clientX;
    }, { passive: true });

    track.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - startX;

      if (Math.abs(dx) > 40) {
        state.bannerSlide =
          dx < 0
            ? Math.min(state.bannerSlide + 1, _bannerCount - 1)
            : Math.max(state.bannerSlide - 1, 0);

        updateBanner();
        startBannerAuto();
      }
    }, { passive: true });

  });
})();
