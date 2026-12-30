const dialog = document.querySelector('dialog');
const input = document.querySelector('#hotel');
const hint = document.querySelector('#hint');
const suggestions = document.querySelector('#suggestions');
const selection = document.querySelector('.selection');
const routes = [...document.querySelectorAll('[data-route]')];
const title = document.querySelector('#routes-title');
const hotelButton = document.querySelector('.hotel-button');
const limit = 30 * 60;
let pending;
let timer;

function cancelPending() {
  clearTimeout(timer);
  pending?.abort();
  pending = null;
}

function openHotel() {
  input.value = '';
  suggestions.replaceChildren();
  hint.textContent = 'Введите хотя бы 3 символа.';
  dialog.showModal();
}

async function request(path, options, onSuccess, retryAction) {
  const controller = new AbortController();
  pending = controller;
  try {
    const response = await fetch(path, { ...options, signal: controller.signal });
    if (!response.ok) throw new Error('Request failed');
    const data = await response.json();
    if (!controller.signal.aborted) onSuccess(data);
  } catch {
    if (controller.signal.aborted) return;
    hint.textContent = 'Сервис временно недоступен. Попробуйте позже или посмотрите все маршруты.';
    const retry = document.createElement('button');
    retry.textContent = 'Повторить';
    retry.onclick = retryAction;
    suggestions.replaceChildren(retry);
  }
}

function search() {
  cancelPending();
  suggestions.replaceChildren();
  const query = input.value.trim();
  if (query.length < 3) {
    hint.textContent = 'Введите хотя бы 3 символа.';
    return;
  }
  hint.textContent = 'Ищем отель…';
  timer = setTimeout(() => {
    request('/api/hotels?q=' + encodeURIComponent(query), {}, places => {
      hint.textContent = places.length ? 'Выберите отель или адрес.' :
        'Ничего не нашли. Попробуйте указать город и улицу.';
      for (const place of places) {
        const button = document.createElement('button');
        button.textContent = place.label;
        button.onclick = () => calculate(place);
        suggestions.append(button);
      }
    }, search);
  }, 400);
}

function calculate(place) {
  cancelPending();
  input.focus();
  suggestions.replaceChildren();
  hint.textContent = 'Считаем время пешком…';
  request('/api/walks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(place.point)
  }, times => showMatches(place.label, times), () => calculate(place));
}

function showMatches(label, times) {
  const nearby = [];
  const unknown = [];
  for (const route of routes) {
    const seconds = times[route.dataset.route];
    route.hidden = !Number.isFinite(seconds) || seconds > limit;
    route.open = false;
    if (!Number.isFinite(seconds)) {
      unknown.push(route.querySelector('summary').firstChild.textContent.trim());
    } else if (!route.hidden) {
      nearby.push(route);
      const minutes = Math.round(seconds / 60);
      route.dataset.time = seconds < 60 ? 'До старта пешком меньше минуты' :
        'До старта пешком ≈ ' + minutes + ' мин';
    }
  }
  nearby.sort((a, b) => times[a.dataset.route] - times[b.dataset.route]);
  for (const route of nearby) selection.parentElement.append(route);
  selection.hidden = false;
  document.querySelector('#hotel-name').textContent = label;
  let message = nearby.length ? 'Маршруты в пределах 30 минут ходьбы от отеля.' :
    'В пределах 30 минут пешком подходящих прогулок нет.';
  if (unknown.length) {
    const warning = 'Не удалось рассчитать время до старта: ' + unknown.join(', ') + '.';
    if (!nearby.length) message = 'Среди рассчитанных маршрутов нет прогулок в пределах 30 минут пешком.';
    message = unknown.length === routes.length ? warning : message + ' ' + warning;
  }
  document.querySelector('#result').textContent = message;
  dialog.close();
  title.focus();
}

function reset() {
  selection.hidden = true;
  for (const route of routes) {
    route.hidden = false;
    delete route.dataset.time;
    selection.parentElement.append(route);
  }
  title.focus();
}

hotelButton.hidden = false;
hotelButton.onclick = openHotel;
document.querySelector('.change').onclick = openHotel;
document.querySelector('.reset').onclick = reset;
document.querySelector('.close').onclick = () => dialog.close();
dialog.addEventListener('close', cancelPending);
input.addEventListener('input', search);
