// Shared helpers: storage, safe DOM creation, login guard
const load = (key, fallback) => JSON.parse(localStorage.getItem(key)) ?? fallback;
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const $ = (sel) => document.querySelector(sel);
// textContent (never innerHTML) keeps user input safe from XSS
function el(tag, text = '', cls = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = cls;
  return node;
}
const user = load('user', null);
if (!user && document.body.dataset.page !== 'login') location.replace('login.html');
$('#profile')?.addEventListener('click', () => {
  if (confirm(`${user.name} (${user.email})\nLog out?`)) {
    localStorage.removeItem('user');
    location.href = 'login.html';
  }
});
