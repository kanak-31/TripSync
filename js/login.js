// Demo auth only: the password is never stored. Real auth arrives with Firebase.
let mode = 'login';
const form = $('#auth');
document.querySelectorAll('[data-mode]').forEach((tab) => tab.onclick = () => {
  mode = tab.dataset.mode;
  document.querySelectorAll('[data-mode]').forEach((t) => t.classList.toggle('active', t === tab));
  document.querySelectorAll('.signup').forEach((f) => {
    f.hidden = mode === 'login';
    f.querySelector('input').required = mode === 'signup';
  });
  form.querySelector('.btn').textContent = tab.textContent;
  $('.error').textContent = '';
});
form.onsubmit = (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if (mode === 'signup' && data.password !== data.confirm) {
    $('.error').textContent = 'Passwords do not match.';
    return;
  }
  save('user', { name: data.name || data.email.split('@')[0], email: data.email });
  location.href = 'index.html';
};
