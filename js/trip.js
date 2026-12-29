const plans = load('plans', []);
const plan = plans.find((p) => p.id === Number(new URLSearchParams(location.search).get('id')));
if (!plan) location.replace('index.html');

$('#title').textContent = plan.name;
$('#meta').textContent = `${plan.place || 'Destination TBD'} · ${plan.date}`;
$('#code').textContent = plan.code;
$('#copy').onclick = async (e) => {
  await navigator.clipboard.writeText(plan.code);
  e.target.textContent = 'Copied';
};
plan.members.forEach((m) => {
  $('#members').append(el('li', m));
  $('#who').append(el('option', m));
});

document.querySelectorAll('[data-tab]').forEach((tab) => tab.onclick = () => {
  document.querySelectorAll('[data-tab]').forEach((t) => {
    t.classList.toggle('active', t === tab);
    $(`#${t.dataset.tab}`).hidden = t !== tab;
  });
});

// Equal split: each person's balance = paid - share. Then match debtors to creditors.
function settlements() {
  const share = plan.expenses.reduce((sum, x) => sum + x.amount, 0) / plan.members.length;
  const balances = plan.members.map((name) => ({
    name,
    value: plan.expenses.filter((x) => x.who === name).reduce((s, x) => s + x.amount, 0) - share
  }));
  const debtors = balances.filter((b) => b.value < -0.01);
  const creditors = balances.filter((b) => b.value > 0.01);
  const result = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(-debtors[i].value, creditors[j].value);
    result.push(`${debtors[i].name} owes ${creditors[j].name} ₹${pay.toFixed(2)}`);
    debtors[i].value += pay;
    creditors[j].value -= pay;
    if (debtors[i].value > -0.01) i++;
    if (creditors[j].value < 0.01) j++;
  }
  return result;
}

function render() {
  $('#messages').replaceChildren(...plan.messages.map((m) => el('li', `${m.who}: ${m.text}`)));
  $('#expenses').replaceChildren(...plan.expenses.map((x) => el('li', `${x.who} paid ₹${x.amount} for ${x.what}`)));
  const owed = settlements();
  $('#settle').replaceChildren(...(owed.length ? owed : ['All settled up.']).map((s) => el('li', s)));
  $('#items').replaceChildren(...plan.items.map((item, index) => {
    const li = el('li', '', 'row'), label = el('label', '', 'check'), box = el('input'), del = el('button', 'Delete', 'link');
    box.type = 'checkbox';
    box.checked = item.done;
    box.onchange = () => { item.done = box.checked; update(); };
    del.onclick = () => { plan.items.splice(index, 1); update(); };
    label.append(box, el('span', item.text));
    li.append(label, del);
    return li;
  }));
}
function update() { save('plans', plans); render(); }
function onSubmit(id, add) {
  $(id).onsubmit = (e) => {
    e.preventDefault();
    add(Object.fromEntries(new FormData(e.target)));
    e.target.reset();
    update();
  };
}
onSubmit('#chatForm', (d) => plan.messages.push({ who: user.name, text: d.text }));
onSubmit('#expForm', (d) => plan.expenses.push({ who: d.who, amount: Number(d.amount), what: d.what }));
onSubmit('#itemForm', (d) => plan.items.push({ text: d.text, done: false }));
render();
