const processBtn = document.getElementById('processBtn');
const generateBtn = document.getElementById('generateBtn');
const statusBox = document.getElementById('status');
const namesInput = document.getElementById('names');

const baseNames = [
  'Алексей',
  'Мария',
  'Иван',
  'Екатерина',
  'Дмитрий',
  'Ольга',
  'Сергей',
  'Анна',
  'Никита',
  'Виктория',
  'Павел',
  'Светлана',
  'Андрей',
  'Татьяна',
  'Максим'
];

generateBtn.addEventListener('click', () => {
  const count = randomInt(5, 10);
  const mixed = shuffle([...baseNames]).slice(0, count).map(randomizeCase);
  namesInput.value = mixed.join('\n');
  showStatus(`Сгенерировано ${count} имён из массива размером 15.`, false);
});

processBtn.addEventListener('click', async () => {
  const names = namesInput.value.trim();

  if (!names) {
    showStatus('Введите хотя бы одно имя или нажмите кнопку генерации.', true);
    return;
  }

  processBtn.disabled = true;
  generateBtn.disabled = true;
  showStatus('Обработка...', false);

  try {
    const response = await fetch('/api/process', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ names })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Не удалось обработать данные.');
    }

    showStatus('Готово. Переходим на вторую страницу...', false);
    setTimeout(() => {
      window.location.href = '/result.html';
    }, 500);
  } catch (error) {
    showStatus(error.message, true);
  } finally {
    processBtn.disabled = false;
    generateBtn.disabled = false;
  }
});

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }

  return items;
}

function randomizeCase(name) {
  return [...name]
    .map((char) => {
      if (!/[а-яёa-z]/i.test(char)) {
        return char;
      }

      return Math.random() < 0.5 ? char.toLowerCase() : char.toUpperCase();
    })
    .join('');
}

function showStatus(message, isError) {
  statusBox.textContent = message;
  statusBox.className = isError ? 'status-box error' : 'status-box success';
}
