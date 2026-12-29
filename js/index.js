const plans = load('plans', []);
$('#greet').textContent = `Hey, ${user?.name} 👋`;
const ICONS = { 'Trip': '🏔️', 'Day out': '🌳', 'Dinner': '🍽️', 'Movie night': '🎬' };
// Compare calendar dates in local time
function countdown(date) {
  const days = Math.round((new Date(`${date}T00:00`) - new Date().setHours(0, 0, 0, 0)) / 86400000);
  if (days < 0) return 'Completed';
  return days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`;
}
function renderStats() {
  const upcoming = plans.filter((p) => countdown(p.date) !== 'Completed').length;
  const friends = new Set(plans.flatMap((p) => p.members).filter((m) => m !== user.name)).size;
  $('#stats').replaceChildren(...[['Plans', plans.length], ['Upcoming', upcoming], ['Friends', friends]].map(([label, value]) => {
    const box = el('div', '', 'stat');
    box.append(el('b', value), el('span', label));
    return box;
  }));
}
function render() {
  renderStats();
  $('#plans').replaceChildren(...plans.map((p) => {
    const card = el('a', '', 'ticket');
    card.href = `trip.html?id=${p.id}`;
    card.append(el('div', ICONS[p.category], 'icon'), el('span', countdown(p.date), 'when'), el('h3', p.name), el('p', `${p.date} · ${p.members.length} members`), el('span', p.category, 'badge'));
    return card;
  }));
  if (!plans.length) $('#plans').append(el('p', 'No plans yet. Tap + to create your first one.'));
}
$('#add').onclick = () => $('#modal').showModal();
$('#new').onsubmit = (e) => {
  if (e.submitter.value === 'cancel') return;
  const data = Object.fromEntries(new FormData(e.target));
  const friends = data.members.split(',').map((n) => n.trim()).filter(Boolean);
  plans.push({
    ...data, id: Date.now(), members: [...new Set([user.name, ...friends])],
    code: Math.random().toString(36).slice(2, 8).toUpperCase(),
    messages: [], expenses: [], items: []
  });
  save('plans', plans);
  e.target.reset();
  render();
};
render();
