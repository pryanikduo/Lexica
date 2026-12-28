/* ============ 1. ВЫПАДАЮЩЕЕ МЕНЮ ============ */
const dropdown = document.querySelector('.dropdown-menu');
const button = document.querySelector('.dropdown-icon');
const menu = document.querySelector('.dropdown-list');

function toggleMenu(forceState) {
  // На страницах без меню ничего не делаем.
  if (!menu || !button) return;

  const isOpen = typeof forceState === 'boolean'
    ? forceState
    : !menu.classList.contains('open');

  menu.classList.toggle('open', isOpen);
  button.setAttribute('aria-expanded', String(isOpen));
}

if (dropdown && button && menu) {
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    toggleMenu();
  });

  document.addEventListener('click', (event) => {
    if (!dropdown.contains(event.target)) {
      toggleMenu(false);
    }
  });
}

/* ============ 2. СТРАНИЦА КАРТОЧЕК ============ */
// Код обучения запускается только на странице, где есть #card.

let words = [];       // Все выражения из data/data.json.
let queue = [];       // Очередь id выражений, которые ещё нужно выучить.
let progress = {};    // { learned: [...], attempts: { "3": 2, "7": 1 } }

const cardEl = document.getElementById('card');

async function initLearnPage() {
  try {
    words = await getWords();
    progress = await loadProgress();

    // Защита от старого или повреждённого формата сохранённого прогресса.
    if (!Array.isArray(progress.learned)) progress.learned = [];
    if (!progress.attempts || typeof progress.attempts !== 'object') {
      progress.attempts = {};
    }
  } catch (error) {
    console.error(error);
    const wordElement = document.getElementById('card-word');
    if (wordElement) wordElement.textContent = 'Could not load words';
    return;
  }

  buildQueue();

  cardEl.addEventListener('click', flipCard);
  cardEl.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      flipCard();
    }
  });

  document.getElementById('learned-btn').addEventListener('click', onLearned);
  document.getElementById('again-btn').addEventListener('click', onAgain);
  document.getElementById('restart-btn').addEventListener('click', onRestart);

  showCard();
}

function buildQueue() {
  queue = words
    .filter((word) => !progress.learned.includes(word.id))
    .map((word) => word.id);
}

function updateProgress() {
  document.getElementById('progress').textContent =
    `Learned ${progress.learned.length} of ${words.length}`;
}

function showCard() {
  updateProgress();

  if (queue.length === 0) {
    showResult();
    return;
  }

  const word = words.find((item) => item.id === queue[0]);
  if (!word) return;

  document.getElementById('card-word').textContent = word.word;
  document.getElementById('card-translation').textContent = word.translation;

  // Картинка с примером показывается на обратной стороне карточки.
  const image = document.getElementById('card-example-image');
  const imagePath = word.exampleImage || '';

  image.onerror = () => {
    image.classList.add('hidden');
    image.removeAttribute('src');
  };

  if (imagePath) {
    image.src = imagePath;
    image.alt = `Illustration for “${word.word}”`;
    image.classList.remove('hidden');
  } else {
    image.classList.add('hidden');
    image.removeAttribute('src');
    image.alt = '';
  }

  cardEl.classList.remove('flipped');
  document.getElementById('answer-buttons').classList.add('hidden');
}

function flipCard() {
  if (queue.length === 0 || cardEl.classList.contains('flipped')) return;

  cardEl.classList.add('flipped');
  document.getElementById('answer-buttons').classList.remove('hidden');
}

async function onLearned() {
  if (queue.length === 0) return;

  const id = queue.shift();
  if (!progress.learned.includes(id)) progress.learned.push(id);

  await saveProgress(progress);
  showCard();
}

async function onAgain() {
  if (queue.length === 0) return;

  const id = queue.shift();
  progress.attempts[id] = (progress.attempts[id] || 0) + 1;
  queue.push(id);

  await saveProgress(progress);
  showCard();
}

function showResult() {
  document.getElementById('study').classList.add('hidden');
  document.getElementById('result').classList.remove('hidden');

  document.getElementById('result-count').textContent =
    `Words learned: ${progress.learned.length}`;

  const hardest = Object.entries(progress.attempts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, count]) => {
      const word = words.find((item) => item.id === Number(id));
      return word ? `${word.word} (${count})` : null;
    })
    .filter(Boolean);

  document.getElementById('result-hard').textContent =
    'Hardest words: ' + (hardest.length ? hardest.join(', ') : 'none, great job!');
}

async function onRestart() {
  progress = { learned: [], attempts: {} };
  await saveProgress(progress);
  buildQueue();

  document.getElementById('result').classList.add('hidden');
  document.getElementById('study').classList.remove('hidden');
  showCard();
}

if (cardEl) {
  initLearnPage();
}
