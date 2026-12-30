const messages = {
  'Запись на занятие': 'Здравствуйте, Анастасия! Хочу записаться на тренировку. Какие занятия есть на этой неделе?',
  'Стретчинг под рэп': 'Здравствуйте, Анастасия! Хочу записаться на стретчинг под рэп. Когда ближайшее занятие и сколько оно стоит?',
  'Wine&Stretching': 'Здравствуйте, Анастасия! Хотим провести Wine&Stretching с подругами. Подскажите, пожалуйста, свободные даты и стоимость.',
  'Стретчинг онлайн': 'Здравствуйте, Анастасия! Хочу купить онлайн-тренировку по стретчингу. Подскажите, пожалуйста, стоимость и как получить доступ.'
};

const dialog = document.createElement('dialog');
dialog.setAttribute('aria-labelledby', 'title');
dialog.innerHTML = `
  <button class="close" aria-label="Закрыть">×</button>
  <h3 id="title"></h3>
  <p>Скопируй текст, открой профиль Анастасии и нажми «Написать».</p>
  <label for="draft">Сообщение</label>
  <textarea id="draft" rows="5"></textarea>
  <button class="outline" id="copy">Скопировать</button>
  <a class="action" href="https://vk.ru/subbotinka_fit" target="_blank" rel="noopener">Открыть ВК ↗</a>
  <p role="status"></p>
`;
document.body.append(dialog);
const draft = dialog.querySelector('textarea');
const status = dialog.querySelector('[role="status"]');

for (const button of document.querySelectorAll('[data-book]')) {
  button.onclick = () => {
    const service = button.dataset.book;
    dialog.querySelector('h3').textContent = service;
    draft.value = messages[service];
    status.textContent = '';
    dialog.showModal();
  };
}

dialog.querySelector('.close').onclick = () => dialog.close();
dialog.querySelector('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(draft.value);
    status.textContent = 'Сообщение скопировано.';
  } catch {
    draft.select();
    status.textContent = 'Скопируй выделенный текст вручную.';
  }
};
