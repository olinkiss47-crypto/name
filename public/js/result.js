const originalList = document.getElementById('originalList');
const processedList = document.getElementById('processedList');

async function loadResults() {
  try {
    const response = await fetch('/api/results');
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Не удалось получить данные.');
    }

    renderOriginalList(data.originalNames, 'Нет данных. Сначала обработайте массив на первой странице.');
    renderProcessedList(data.processedNames, 'Нет данных. Сначала обработайте массив на первой странице.');
  } catch (error) {
    renderOriginalList([], error.message);
    renderProcessedList([], error.message);
  }
}

function renderOriginalList(items, emptyMessage) {
  originalList.innerHTML = '';

  if (!items.length) {
    const li = document.createElement('li');
    li.textContent = emptyMessage;
    originalList.appendChild(li);
    return;
  }

  items.forEach((item) => {
    const li = document.createElement('li');
    li.textContent = item;
    originalList.appendChild(li);
  });
}

function renderProcessedList(items, emptyMessage) {
  processedList.innerHTML = '';

  if (!items.length) {
    const li = document.createElement('li');
    li.textContent = emptyMessage;
    processedList.appendChild(li);
    return;
  }

  items.forEach((item) => {
    const li = document.createElement('li');
    const count = typeof item.correctedLetters === 'number' ? item.correctedLetters : 0;
    li.innerHTML = `<span class="name-main">${item.name}</span><span class="name-meta">исправлено букв: ${count}</span>`;
    processedList.appendChild(li);
  });
}

loadResults();
