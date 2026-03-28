const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const dataDir = path.join(__dirname, 'data');
const originalPath = path.join(dataDir, 'original-names.json');
const processedPath = path.join(dataDir, 'processed-names.json');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function normalizeNames(rawText) {
  return rawText
    .split(/\r?\n|,|;/)
    .map((name) => name.trim())
    .filter(Boolean);
}

function capitalizeFirst(name) {
  if (!name) return name;
  return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
}

function countCorrectedLetters(original, corrected) {
  let fixed = 0;
  const maxLength = Math.max(original.length, corrected.length);

  for (let i = 0; i < maxLength; i += 1) {
    const originalChar = original[i] || '';
    const correctedChar = corrected[i] || '';

    if (originalChar !== correctedChar) {
      fixed += 1;
    }
  }

  return fixed;
}

app.post('/api/process', (req, res) => {
  try {
    const text = req.body.names || '';
    const originalNames = normalizeNames(text);

    if (!originalNames.length) {
      return res.status(400).json({ message: 'Введите хотя бы одно имя.' });
    }

    const processedEntries = originalNames
      .map((originalName) => {
        const processedName = capitalizeFirst(originalName);
        return {
          originalName,
          processedName,
          correctedLetters: countCorrectedLetters(originalName, processedName)
        };
      })
      .sort((a, b) => a.processedName.localeCompare(b.processedName, 'ru'));

    const processedNames = processedEntries.map((entry) => ({
      name: entry.processedName,
      correctedLetters: entry.correctedLetters,
      source: entry.originalName
    }));

    fs.writeFileSync(originalPath, JSON.stringify(originalNames, null, 2), 'utf8');
    fs.writeFileSync(processedPath, JSON.stringify(processedNames, null, 2), 'utf8');

    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка сервера при обработке данных.' });
  }
});

app.get('/api/results', (req, res) => {
  try {
    const originalNames = fs.existsSync(originalPath)
      ? JSON.parse(fs.readFileSync(originalPath, 'utf8'))
      : [];

    const processedNames = fs.existsSync(processedPath)
      ? JSON.parse(fs.readFileSync(processedPath, 'utf8'))
      : [];

    res.json({ originalNames, processedNames });
  } catch (error) {
    res.status(500).json({ message: 'Не удалось прочитать данные из файлов.' });
  }
});

app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});
