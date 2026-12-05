import { contarRegalos, sortear } from './sorteo.js';

const storageKey = 'sorteador-de-regalos-v1';
let state = { personas: [], regalos: [], cajas: [] };

try {
  const saved = localStorage.getItem(storageKey);
  if (saved) state = JSON.parse(saved);
} catch {
  // El sorteo sigue disponible si el navegador bloquea el almacenamiento.
}

const $ = (id) => document.getElementById(id);
const peopleForm = $('people-form');
const giftForm = $('gift-form');
const personName = $('person-name');
const giftName = $('gift-name');
const giftQuantity = $('gift-quantity');

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // Conserva el sorteo en memoria durante la visita.
  }
}

function showError(message = '') {
  const error = $('draw-error');
  error.hidden = !message;
  error.textContent = message;
}

function updateBalance() {
  const people = state.personas.length;
  const gifts = contarRegalos(state.regalos);
  const balance = $('balance-detail');

  $('people-count').textContent = people;
  $('gift-count').textContent = gifts ?? '—';
  $('people-empty').hidden = people > 0;
  $('gifts-empty').hidden = state.regalos.length > 0;
  balance.classList.toggle('is-ready', people > 0 && gifts === people);

  if (gifts === null) {
    balance.textContent = 'Revisa la cantidad de los regalos.';
  } else if (people === 0 && gifts === 0) {
    balance.textContent = 'Agrega a las personas y los regalos para empezar.';
  } else if (people === gifts) {
    balance.textContent = 'Listo para sortear. Hay un regalo para cada persona.';
  } else {
    const peopleLabel = people === 1 ? 'persona' : 'personas';
    const giftsLabel = gifts === 1 ? 'regalo' : 'regalos';
    balance.textContent = `${people} ${peopleLabel} · ${gifts} ${giftsLabel}`;
  }
}

function renderEntries(entries, listId, templateId, nameOf) {
  const list = $(listId);
  const rows = entries.map((entry, index) => {
    const row = $(templateId).content.firstElementChild.cloneNode(true);
    const name = nameOf(entry);
    const remove = row.querySelector('.remove-button');
    const quantity = row.querySelector('.row-quantity');

    row.querySelector('.row-name').textContent = name;
    remove.setAttribute('aria-label', `Quitar ${name}`);
    remove.addEventListener('click', () => {
      entries.splice(index, 1);
      save();
      showError();
      renderLists();
      const remainingButtons = list.querySelectorAll('.remove-button');
      const next = remainingButtons[Math.min(index, remainingButtons.length - 1)];
      (next ?? (templateId === 'gift-row' ? giftName : personName)).focus();
    });

    if (quantity) {
      quantity.value = entry.cantidad;
      quantity.setAttribute('aria-label', `Cantidad de ${name}`);
      quantity.addEventListener('input', () => {
        entry.cantidad = quantity.value;
        save();
        showError();
        updateBalance();
      });
    }

    return row;
  });
  list.replaceChildren(...rows);
}

function renderLists() {
  renderEntries(state.personas, 'people-list', 'person-row', (name) => name);
  renderEntries(state.regalos, 'gift-list', 'gift-row', (gift) => gift.nombre);
  updateBalance();
}

function addPerson() {
  personName.value = personName.value.trim();
  if (!peopleForm.reportValidity()) return false;
  state.personas.push(personName.value);
  peopleForm.reset();
  return true;
}

function addGift() {
  giftName.value = giftName.value.trim();
  if (!giftForm.reportValidity()) return false;
  if (contarRegalos([{ cantidad: giftQuantity.value }]) === null) {
    showError('La cantidad de cada regalo debe ser un número entero mayor que cero.');
    giftQuantity.focus();
    return false;
  }

  state.regalos.push({ nombre: giftName.value, cantidad: giftQuantity.value });
  giftForm.reset();
  return true;
}

function submitEntry(event, add, focusField) {
  event.preventDefault();
  showError();
  if (!add()) return;
  save();
  renderLists();
  focusField.focus();
}

peopleForm.addEventListener('submit', (event) => submitEntry(event, addPerson, personName));
giftForm.addEventListener('submit', (event) => submitEntry(event, addGift, giftName));

function updateOpenedCount() {
  const total = state.cajas.length;
  const opened = state.cajas.filter((box) => box.abierto).length;
  $('opened-count').textContent = total === 1
    ? `${opened} de 1 regalo abierto`
    : `${opened} de ${total} regalos abiertos`;
}

function showBoxes(moveFocus = false) {
  const hasBoxes = state.cajas.length > 0;
  $('setup').hidden = hasBoxes;
  $('results').hidden = !hasBoxes;
  if (!hasBoxes) return;

  const boxes = state.cajas.map((box, index) => {
    const button = $('gift-box').content.firstElementChild.cloneNode(true);
    const prize = button.querySelector('.card-prize');
    prize.id = `prize-${index + 1}`;
    button.setAttribute('aria-controls', prize.id);
    button.querySelector('.card-person').textContent = box.persona;

    function reveal() {
      prize.textContent = box.premio;
      button.classList.add('is-open');
      button.setAttribute('aria-label', `${box.persona} recibió ${box.premio}`);
      button.setAttribute('aria-expanded', 'true');
      button.setAttribute('aria-disabled', 'true');
    }

    if (box.abierto) reveal();
    else button.setAttribute('aria-label', `Abrir el regalo de ${box.persona}`);

    button.addEventListener('click', () => {
      if (box.abierto) return;
      box.abierto = true;
      reveal();
      updateOpenedCount();
      save();
    });

    return button;
  });

  $('boxes').replaceChildren(...boxes);
  updateOpenedCount();
  if (moveFocus) $('results-heading').focus();
}

function draw() {
  state.cajas = sortear(state.personas, state.regalos);
  save();
  showBoxes(true);
}

$('draw').addEventListener('click', () => {
  showError();
  if (personName.value.trim() && addPerson()) {
    save();
    renderLists();
  }
  if (giftName.value.trim()) {
    if (!addGift()) return;
    save();
    renderLists();
  }

  try {
    draw();
  } catch (error) {
    showError(error.message);
  }
});

$('redraw').addEventListener('click', draw);

$('restart').addEventListener('click', () => {
  state.regalos = [];
  state.cajas = [];
  peopleForm.reset();
  giftForm.reset();
  save();
  showError();
  showBoxes();
  renderLists();
  giftName.focus();
});

renderLists();
showBoxes();
