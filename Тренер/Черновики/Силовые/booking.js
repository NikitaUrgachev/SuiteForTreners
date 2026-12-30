const dialog = document.querySelector('dialog');
const form = dialog.querySelector('form');
const format = document.querySelector('#format');
const goal = document.querySelector('#goal');
const message = document.querySelector('#message');
const draft = message.querySelector('textarea');
const status = message.querySelector('[role="status"]');

function showForm() {
  form.hidden = false;
  message.hidden = true;
  status.textContent = '';
  format.focus();
}

for (const button of document.querySelectorAll('[data-book]')) {
  button.onclick = () => {
    format.value = button.dataset.book;
    dialog.showModal();
    showForm();
  };
}

dialog.querySelector('.close').onclick = () => dialog.close();
document.querySelector('#edit').onclick = showForm;

form.onsubmit = event => {
  event.preventDefault();
  const requests = {
    gym: 'Хочу записаться на тренировку в зале.',
    online: 'Хочу записаться на онлайн-тренировку.',
    plan: 'Хочу заказать индивидуальный план тренировок.',
    '': 'Помогите выбрать формат тренировок.'
  };
  const target = goal.value.trim();
  const details = target ? ' Моя цель — ' + target + (/[.!?]$/.test(target) ? '' : '.') : '';
  draft.value = 'Здравствуйте! ' + requests[format.value] + details +
    ' Подскажите, пожалуйста, стоимость и когда можно начать?';
  form.hidden = true;
  message.hidden = false;
  draft.focus();
};

document.querySelector('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(draft.value);
    status.textContent = 'Скопировано. Вставь сообщение в чат с тренером.';
  } catch {
    draft.select();
    status.textContent = 'Скопируй выделенный текст вручную.';
  }
};
