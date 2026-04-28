/* ═══════════════════════════════════════════════
   DigiVault — data.js
   Shared data constants. Include on every page.
═══════════════════════════════════════════════ */

const CATEGORIES = [
  { id: 'game',  name: 'Game Accounts',     emoji: '🎮', color: '#0f3460' },
  { id: 'web',   name: 'Website Templates', emoji: '🌐', color: '#1a2a4a' },
  { id: 'canva', name: 'Canva Templates',   emoji: '🎨', color: '#2d0a3e' },
  { id: 'other', name: 'Other Digital',     emoji: '💾', color: '#0a1a1a' },
];

const SUBCATEGORIES = {
  'Game Accounts': [
    { name: 'PUBG',         emoji: '🎯' },
    { name: 'Fortnite',     emoji: '🏗️' },
    { name: 'eFootball',     emoji: '⚽' },
    { name: 'Clash Royale', emoji: '⚔️' },
  ],
  'Website Templates': [
    { name: 'Ecommerce',  emoji: '🛒' },
    { name: 'Portfolio',  emoji: '💼' },
    { name: 'Agency',     emoji: '🏢' },
    { name: 'Restaurant', emoji: '🍽️' },
  ],
  'Canva Templates': [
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
  { id: 1,  title: 'PUBG Diamond Account',    sub: 'Game Accounts',     price: '$45.00',  emoji: '🎯', seller: 'ProGamer99',  location: 'Erbil, Iraq',          contact: { platform: 'telegram',  value: '@ProGamer99'             }, sold: false, desc: 'High-level PUBG account with Diamond rank, rare skins and battle pass. Fully verified account with email included. Instant delivery guaranteed.' },
  { id: 2,  title: 'Fortnite OG Account',     sub: 'Game Accounts',     price: '$120.00', emoji: '🏗️', seller: 'VaultDeals',  location: 'Dubai, UAE',           contact: { platform: 'whatsapp',  value: '+971 50 123 4567'        }, sold: false, desc: 'Original Fortnite account from Season 1 with exclusive OG skins. Very rare. Full access provided with original email transfer.' },
  { id: 3,  title: 'EA FC 25 Ultimate Team',  sub: 'Game Accounts',     price: '$35.00',  emoji: '⚽', seller: 'FCSeller',    location: 'Cairo, Egypt',         contact: { platform: 'discord',   value: 'FCSeller#4521'           }, sold: false, desc: 'EA FC 25 account with 500k coins, multiple Icons, and active Ultimate Team squad. Ready to play.' },
  { id: 4,  title: 'Shopify Ecom Template',   sub: 'Website Templates', price: '$29.00',  emoji: '🛒', seller: 'WebCraft',    location: 'London, UK',           contact: { platform: 'instagram', value: '@webcraft.store'         }, sold: false, desc: 'Professional Shopify-ready ecommerce template. Fully responsive, dark mode, product pages, cart. Easy to customize.' },
  { id: 5,  title: 'Portfolio Pro Template',  sub: 'Website Templates', price: '$19.00',  emoji: '💼', seller: 'DesignLab',   location: 'Istanbul, Turkey',    contact: { platform: 'telegram',  value: '@designlab_pro'          }, sold: false, desc: 'Clean, modern portfolio site template. Perfect for freelancers and creatives. Includes animations and contact form.' },
  { id: 6,  title: 'Instagram Pack 2024',     sub: 'Canva Templates',   price: '$9.00',   emoji: '📸', seller: 'CanvaQueen',  location: 'Riyadh, Saudi Arabia', contact: { platform: 'instagram', value: '@canvaqueen.co'          }, sold: false, desc: '50 fully editable Instagram post & story templates. Modern minimal style. Suitable for all niches.' },
  { id: 7,  title: 'Business Branding Kit',   sub: 'Canva Templates',   price: '$15.00',  emoji: '📊', seller: 'BrandMaker',  location: 'Amman, Jordan',        contact: { platform: 'whatsapp',  value: '+962 79 000 1234'        }, sold: false, desc: 'Complete business branding kit in Canva: logo templates, business cards, letterheads, social media banners.' },
  { id: 10, title: 'Clash Royale Max',        sub: 'Game Accounts',     price: '$55.00',  emoji: '⚔️', seller: 'ClashKing',   location: 'Baghdad, Iraq',        contact: { platform: 'telegram',  value: '@clashking_iq'           }, sold: false, desc: 'Level 14 Clash Royale account with all cards maxed. Legendary arena rank. Instant delivery.' },
  { id: 11, title: 'Agency Website Template', sub: 'Website Templates', price: '$39.00',  emoji: '🏢', seller: 'AgencyHub',   location: 'Toronto, Canada',      contact: { platform: 'facebook',  value: 'facebook.com/agencyhub'  }, sold: false, desc: 'Premium agency website template with animated hero, service pages, team section, and blog.' },
  { id: 12, title: 'Resume Canva Pack',       sub: 'Canva Templates',   price: '$7.00',   emoji: '📄', seller: 'ResumeAce',   location: 'Beirut, Lebanon',      contact: { platform: 'phone',     value: '+961 3 123 456'          }, sold: false, desc: '10 modern Canva resume templates. ATS-friendly, easy to edit, professional fonts included.' },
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

/* ── Shared card background helper ─────────── */
function cardBg(sub) {
  const map = {
    'Game Accounts':     '#eef2ff',
    'Website Templates': '#eff6ff',
    'Canva Templates':   '#fdf4ff',
    'Other Digital':     '#f0f9ff',
  };
  return map[sub] || '#f5f5f7';
}

/* ── Platform display metadata ──────────────── */
const PLATFORM_META = {
  phone:     { label: 'Phone Number', icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,    action: (v) => `tel:${v}`     },
  telegram:  { label: 'Telegram',    icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M22 2L11 13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 2L15 22l-4-9-9-4 20-7z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,            action: (v) => `https://t.me/${v.replace('@','')}` },
  whatsapp:  { label: 'WhatsApp',    icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,          action: (v) => `https://wa.me/${v.replace(/\D/g,'')}` },
  instagram: { label: 'Instagram',   icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="20" height="20" rx="5" stroke="currentColor" stroke-width="1.8"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" stroke="currentColor" stroke-width="1.8"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,        action: (v) => `https://instagram.com/${v.replace('@','')}` },
  facebook:  { label: 'Facebook',    icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,            action: (v) => v.startsWith('http') ? v : `https://${v}` },
  discord:   { label: 'Discord',     icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" stroke="currentColor" stroke-width=".5" fill="currentColor"/></svg>`, action: (v) => v.startsWith('http') ? v : null },
  other:     { label: 'Link',        icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,              action: (v) => v.startsWith('http') ? v : `https://${v}` },
};

/* ── Sold-state persistence ──────────────────── */
function getSoldIds() {
  try { return JSON.parse(localStorage.getItem('dv_sold_ids') || '[]'); } catch(e) { return []; }
}
function markProductSold(id) {
  const ids = getSoldIds();
  if (!ids.includes(id)) { ids.push(id); localStorage.setItem('dv_sold_ids', JSON.stringify(ids)); }
}
function unmarkProductSold(id) {
  const ids = getSoldIds().filter(i => i !== id);
  localStorage.setItem('dv_sold_ids', JSON.stringify(ids));
}
function isProductSold(id) {
  return getSoldIds().includes(id);
}

/* ── Navigate to product-view.html ─────────── */
function openProduct(p) {
  try { localStorage.setItem('dv_product', JSON.stringify(p)); } catch(e) {}
  window.location.href = 'product-view.html';
}

/* ── Admin state ────────────────────────────── */
const ADMIN_CREDS = { email: 'admin@digivault.com', pass: 'Admin@2024' };

function isAdmin() {
  return localStorage.getItem('dv_admin') === '1';
}
function loginAdmin(email, pass) {
  if (email.trim().toLowerCase() === ADMIN_CREDS.email && pass === ADMIN_CREDS.pass) {
    localStorage.setItem('dv_admin', '1');
    return true;
  }
  return false;
}
function logoutAdmin() {
  localStorage.removeItem('dv_admin');
}

/* ── Coin helper (admin = unlimited) ────────── */
function getCoins() {
  if (isAdmin()) return Infinity;
  return parseInt(localStorage.getItem('dv_coins') || '0');
}
function setCoins(n) {
  if (!isAdmin()) localStorage.setItem('dv_coins', n);
}

/* ── Admin: Our Store products (persisted) ──── */
const DEFAULT_STORE_PRODUCTS = [
  { id: 's1', emoji:'🎮', title:'Valorant Radiant Account',  sub:'Game Accounts',     price:'$29.99', bg:'#eef2ff' },
  { id: 's2', emoji:'🌐', title:'SaaS Landing Page Kit',     sub:'Website Templates', price:'$19.99', bg:'#eff6ff' },
  { id: 's3', emoji:'🎨', title:'Instagram Reels Pack ×30',  sub:'Canva Templates',   price:'$12.99', bg:'#fdf4ff' },
  { id: 's6', emoji:'🏆', title:'FC 25 Ultimate Team',       sub:'Game Accounts',     price:'$24.99', bg:'#eef2ff' },
  { id: 's7', emoji:'🖥️', title:'Agency Portfolio Template', sub:'Website Templates', price:'$34.99', bg:'#eff6ff' },
  { id: 's8', emoji:'✨', title:'Brand Identity Canva Set',  sub:'Canva Templates',   price:'$17.99', bg:'#fdf4ff' },
];
function getStoreProducts() {
  try {
    const raw = localStorage.getItem('dv_store_products');
    return raw ? JSON.parse(raw) : [...DEFAULT_STORE_PRODUCTS];
  } catch(e) { return [...DEFAULT_STORE_PRODUCTS]; }
}
function saveStoreProducts(arr) {
  try { localStorage.setItem('dv_store_products', JSON.stringify(arr)); } catch(e) {}
}

/* ── Demo users (admin coins panel) ─────────── */
const DEMO_USERS = [
  { id: 'u1', name: 'ProGamer99',  email: 'progamer@gmail.com',   avatar: 'P', coins: 250 },
  { id: 'u2', name: 'WebCraft',    email: 'webcraft@gmail.com',   avatar: 'W', coins: 180 },
  { id: 'u3', name: 'CanvaQueen',  email: 'canvaqueen@gmail.com', avatar: 'C', coins: 0   },
  { id: 'u4', name: 'AIVault',     email: 'aivault@gmail.com',    avatar: 'A', coins: 500 },
  { id: 'u5', name: 'BrandMaker',  email: 'brand@gmail.com',      avatar: 'B', coins: 75  },
];
function getUserCoins(uid) {
  const base = DEMO_USERS.find(u => u.id === uid)?.coins || 0;
  return parseInt(localStorage.getItem(`dv_uc_${uid}`) ?? base);
}
function sendCoinsToUser(uid, amount) {
  localStorage.setItem(`dv_uc_${uid}`, getUserCoins(uid) + amount);
}

/* ── Admin: deleted marketplace posts ──────── */
function getAdminDeletedIds() {
  try { return JSON.parse(localStorage.getItem('dv_admin_deleted') || '[]'); } catch(e) { return []; }
}
function adminDeletePost(id) {
  const ids = getAdminDeletedIds();
  if (!ids.includes(id)) { ids.push(id); localStorage.setItem('dv_admin_deleted', JSON.stringify(ids)); }
}
function isAdminDeleted(id) {
  return getAdminDeletedIds().includes(id);
}

/* ── Login-session helpers ──────────────────── */
function isLoggedIn() {
  return localStorage.getItem('dv_logged_in') === 'true';
}
function requireLogin() {
  if (!isLoggedIn()) { window.location.replace('index.html'); return false; }
  return true;
}
function doLogout() {
  localStorage.removeItem('dv_logged_in');
  localStorage.removeItem('dv_admin');
  window.location.replace('index.html');
}