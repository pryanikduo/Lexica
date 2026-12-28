const PROGRESS_KEY = 'lexica-progress';

async function getWords() {
  const response = await fetch('data/data.json');

  if (!response.ok) {
    throw new Error('Could not load words: ' + response.status);
  }

  const words = await response.json();

  if (!Array.isArray(words)) {
    throw new Error('Invalid words data: expected an array');
  }

  return words.map((item) => ({
    ...item,
    exampleImage: item.exampleImage || ''
  }));
}

async function loadProgress() {
  try {
    const saved = localStorage.getItem(PROGRESS_KEY);
    if (saved) return JSON.parse(saved);
  } catch (error) {
    console.error('Could not read progress', error);
  }

  return { learned: [], attempts: {} };
}

async function saveProgress(progress) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch (error) {
    console.error('Could not save progress', error);
  }
}
