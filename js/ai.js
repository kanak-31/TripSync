// Mock suggestions for Phase 1; Phase 3 replaces this array with a Gemini API call
const PLACES = [
  { name: 'Lakeside cafe', type: 'Food', vibes: ['Relaxed', 'Foodie'], cost: 350 },
  { name: 'Adventure park', type: 'Activity', vibes: ['Adventure', 'Fun'], cost: 700 },
  { name: 'City museum', type: 'Culture', vibes: ['Cultural', 'Relaxed'], cost: 150 },
  { name: 'Rooftop lounge', type: 'Night out', vibes: ['Party', 'Foodie'], cost: 900 }
];
const form = $('#ai');
['Adventure', 'Relaxed', 'Cultural', 'Foodie', 'Party', 'Fun'].forEach((vibe) => {
  const label = el('label'), box = el('input');
  Object.assign(box, { type: 'checkbox', name: 'vibe', value: vibe });
  label.append(box, el('span', vibe));
  $('#vibes').append(label);
});
form.type.onchange = () => {
  form.other.hidden = form.type.value !== 'Other';
  form.other.required = !form.other.hidden;
};
form.onsubmit = (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const vibes = data.getAll('vibe');
  const budget = data.get('per') === 'total' ? data.get('budget') / data.get('count') : Number(data.get('budget'));
  const matches = PLACES.filter((p) => p.cost <= budget && (!vibes.length || p.vibes.some((v) => vibes.includes(v))));
  $('#results').replaceChildren(...matches.map((p) => {
    const card = el('article', '', 'ticket');
    card.append(el('h3', p.name), el('p', `Sample idea near ${data.get('place')}, about ₹${p.cost} per person`), el('span', p.type, 'badge'));
    return card;
  }));
  if (!matches.length) $('#results').append(el('p', 'No matches. Try a higher budget or a different vibe.'));
};
