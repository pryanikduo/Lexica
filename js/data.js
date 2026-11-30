// js/data.js — единственное место, которое знает, ОТКУДА берутся данные.
// Если позже появится сервер, менять нужно будет только эти функции.

const PROGRESS_KEY = 'lexica-progress';

// Возвращает массив слов из words.json
async function getWords() {
  const response = await fetch('data/words.json');
  if (!response.ok) {
    throw new Error('Could not load words: ' + response.status);
  }
  return await response.json();
}

// Возвращает сохранённый прогресс или пустой, если ничего нет
// Формат: { learned: [id, id, ...], attempts: { "3": 2, "7": 1 } }
async function loadProgress() {
  try {
    const saved = localStorage.getItem(PROGRESS_KEY);
    if (saved) return JSON.parse(saved);
  } catch (error) {
    console.error('Could not read progress', error);
  }
  return { learned: [], attempts: {} };
}

// Сохраняет прогресс
async function saveProgress(progress) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch (error) {
    console.error('Could not save progress', error);
  }
}